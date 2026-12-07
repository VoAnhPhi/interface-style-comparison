import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import { prepareScrollRestoration } from "./routing/scrollRestoration";
import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/site.css";

prepareScrollRestoration();

// The local AI trial's entry styles: dev server only, so the build emits no trace of them.
if (import.meta.env.DEV) {
  void import("./styles/ask-entry.css");
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
