import type { IncomingMessage, ServerResponse } from "node:http";
import { loadEnv, type Plugin, type ViteDevServer } from "vite";
import { ASK_ENDPOINT, type AskResponse } from "./wire";

/** A question is at most 500 characters; anything far larger is not a question. */
const MAX_BODY_BYTES = 16_000;
const ASK_MODULE = "/server/ai/ask.ts";

type AskModule = typeof import("./ask");

function send(res: ServerResponse, status: number, body: AskResponse) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<string | null> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];

    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        resolve(null);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handle(server: ViteDevServer, req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Allow", "POST");
    res.end();
    return;
  }

  // Read on every request, so a key saved in .env.local works without a restart.
  // Only the server reads it: the name has no VITE_ prefix, so Vite never puts it in the page.
  const env = loadEnv(server.config.mode, server.config.root, "");
  const apiKey = env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    send(res, 503, {
      ok: false,
      code: "missing-key",
      message: "No OPENAI_API_KEY in .env.local. Add it and ask again.",
    });
    return;
  }

  const body = await readBody(req);
  let input: unknown = null;

  try {
    input = body === null ? null : JSON.parse(body);
  } catch {
    input = null;
  }

  // Loaded through Vite, so edits to the server code apply without a restart.
  const { answerQuestion } = (await server.ssrLoadModule(ASK_MODULE)) as AskModule;
  const result = await answerQuestion(input, { apiKey, model: env.AI_MODEL, effort: env.AI_REASONING_EFFORT });

  send(res, result.ok ? 200 : result.code === "invalid-request" ? 400 : 502, result);
}

/**
 * Serves the local AI trial from the dev server only (`apply: "serve"`): the
 * production build has no endpoint and no key.
 */
export function researchAiDevServer(): Plugin {
  return {
    name: "research-ai-dev-server",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(ASK_ENDPOINT, (req, res) => {
        handle(server, req, res).catch((error: unknown) => {
          server.config.logger.error(`[ai] ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
          if (!res.headersSent) {
            send(res, 500, { ok: false, code: "unavailable", message: "The dev server failed; see the terminal." });
          }
        });
      });
    },
  };
}
