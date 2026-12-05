import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  DETAIL_PARAM,
  parseDetailParam,
  withDetailParam,
  type DetailIds,
  type DetailRef,
} from "../../../domain/research";

/** Marks the history entry this document pushed to open the panel, so Close can go back to the entry before it. */
const PUSHED_FLAG = "detailPushed";
/** Marks an entry whose link named a detail the page does not have; the page says so once. */
const REMOVED_FLAG = "detailRemoved";

type HistoryUserState = Record<string, unknown> | null;

function readState(state: unknown): HistoryUserState {
  return state && typeof state === "object" ? (state as Record<string, unknown>) : null;
}

function withoutKey(state: unknown, key: string): HistoryUserState {
  const current = readState(state);
  if (!current || !(key in current)) return current;

  const rest = { ...current };
  delete rest[key];
  return Object.keys(rest).length > 0 ? rest : null;
}

/** The history state for the canonical rewrite that removed an invalid detail value. */
export function markDetailRemoved(state: unknown): Record<string, unknown> {
  return { ...readState(state), [REMOVED_FLAG]: true };
}

export type DetailControls = {
  /** The open item; an invalid value reads as none (the page's canonicaliser removes it). */
  current: DetailRef | null;
  /** The URL that opens `ref`, for real links that work in a new tab too. */
  hrefFor: (ref: DetailRef) => string;
  open: (ref: DetailRef) => void;
  close: () => void;
  /** Whether the canonicaliser removed a detail this page does not have. */
  wasRemoved: boolean;
  dismissRemoved: () => void;
};

/**
 * The detail panel's state, kept only in the URL. Opening from closed pushes an
 * entry, so Back closes the panel; switching items while open replaces it.
 * Close goes back only over an entry this document pushed; otherwise (a
 * direct visit, a shared link) it replaces the key away, so Close never
 * leaves the site. The fragment is dropped: in-page links never write one, and
 * keeping a shared one would land on it again with every change of item.
 */
export function useDetailParam(ids: DetailIds): DetailControls {
  const location = useLocation();
  const navigate = useNavigate();
  const value = new URLSearchParams(location.search).get(DETAIL_PARAM);
  const parsed = parseDetailParam(value, ids);
  const kind = parsed && parsed !== "invalid" ? parsed.kind : null;
  const id = parsed && parsed !== "invalid" ? parsed.id : null;
  const current = useMemo<DetailRef | null>(() => (kind && id ? { kind, id } : null), [id, kind]);
  const { hash, pathname, search, state } = location;

  const hrefFor = useCallback((ref: DetailRef) => `${pathname}${withDetailParam(search, ref)}`, [pathname, search]);

  const open = useCallback((ref: DetailRef) => {
    const nextSearch = withDetailParam(search, ref);
    if (nextSearch === search) return;

    const nextState = withoutKey(state, REMOVED_FLAG);
    if (current) {
      navigate({ pathname, search: nextSearch }, { replace: true, state: nextState });
    } else {
      navigate({ pathname, search: nextSearch }, { state: { ...nextState, [PUSHED_FLAG]: true } });
    }
  }, [current, navigate, pathname, search, state]);

  const close = useCallback(() => {
    if (!current) return;

    if (readState(state)?.[PUSHED_FLAG] === true) {
      navigate(-1);
      return;
    }

    navigate({ pathname, search: withDetailParam(search, null) }, { replace: true, state: withoutKey(state, PUSHED_FLAG) });
  }, [current, navigate, pathname, search, state]);

  const dismissRemoved = useCallback(() => {
    navigate({ pathname, search, hash }, { replace: true, state: withoutKey(state, REMOVED_FLAG) });
  }, [hash, navigate, pathname, search, state]);

  return {
    current,
    hrefFor,
    open,
    close,
    wasRemoved: readState(state)?.[REMOVED_FLAG] === true,
    dismissRemoved,
  };
}
