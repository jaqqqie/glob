import { useCallback, useEffect, useRef, useState } from "react";
import type { Page, Result } from "../../shared/edition.ts";
import { read, write } from "./storage.ts";
import { isCurrent, pageNow, type Saved } from "./today.ts";

export type Loaded = {
  page: Page | null;
  /** When the page was fetched, if the server can't be reached now. */
  offlineSince: number | null;
  /** Still waiting for today's page. */
  loading: boolean;
  reload: () => void;
  addResult: (result: Result) => void;
};

const LAST_PAGE = "page";
const UNSENT = "unsent-results";
const STALE = 60_000;
const RETRY = 15_000;

async function ask<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Results played without a connection wait on the phone until the server has them. */
async function sendUnsent() {
  for (const result of read<Result[]>(UNSENT) ?? []) {
    const res = await fetch("/api/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result),
      signal: AbortSignal.timeout(8000),
    });
    // A refusal won't change by asking again; anything else is worth another try.
    if (!res.ok && res.status !== 400) throw new Error(`HTTP ${res.status}`);
    const rest = (read<Result[]>(UNSENT) ?? []).filter(
      (each) => each.game !== result.game || each.day !== result.day,
    );
    write(UNSENT, rest);
  }
}

/** Shows the last page at once, then the server's, and keeps it current while the app is open. */
export function usePage(enabled: boolean): Loaded {
  const [saved, setSaved] = useState(() =>
    enabled ? read<Saved>(LAST_PAGE) : null,
  );
  const [state, setState] = useState<"loading" | "ok" | "offline">("loading");
  const [unsent, setUnsent] = useState(() => read<Result[]>(UNSENT) ?? []);
  const [now, setNow] = useState(() => new Date());
  const again = useRef<ReturnType<typeof setTimeout>>(undefined);
  const askedAt = useRef(0);

  const load = useCallback(async () => {
    clearTimeout(again.current);
    askedAt.current = Date.now();
    try {
      await sendUnsent();
      const page = await ask<Page>("/api/page");
      const next = { page, at: Date.now() };
      write(LAST_PAGE, next);
      setSaved(next);
      setNow(new Date());
      setUnsent(read<Result[]>(UNSENT) ?? []);
      setState("ok");
      const waiting = page.edition?.date !== page.today;
      if (page.refreshing || waiting) {
        again.current = setTimeout(load, page.refreshing ? 3000 : 30_000);
      }
    } catch {
      setState("offline");
      again.current = setTimeout(load, RETRY);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    load();
    // The home-screen app stays in memory for days, so coming back to it has to count as opening it.
    const onShow = () => {
      if (document.hidden) return;
      // The date may have changed since.
      setNow(new Date());
      if (Date.now() - askedAt.current > STALE) load();
    };
    document.addEventListener("visibilitychange", onShow);
    addEventListener("online", load);
    return () => {
      clearTimeout(again.current);
      document.removeEventListener("visibilitychange", onShow);
      removeEventListener("online", load);
    };
  }, [enabled, load]);

  const addResult = useCallback(
    (result: Result) => {
      const waiting = [...(read<Result[]>(UNSENT) ?? []), result];
      write(UNSENT, waiting);
      setUnsent(waiting);
      load();
    },
    [load],
  );

  const offline = state === "offline";
  return {
    page: saved && pageNow(saved, unsent, now),
    offlineSince: offline ? (saved?.at ?? null) : null,
    loading:
      state === "loading" || (!offline && !!saved && !isCurrent(saved, now)),
    reload: load,
    addResult,
  };
}
