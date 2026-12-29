import type { AddressInfo } from "node:net";
import { type ServerType, serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";

export function createApp(dist: string) {
  const app = new Hono();
  app.use(
    serveStatic({
      root: dist,
      onFound: (path, c) => {
        // Vite puts a content hash in the names under assets/. Everything else must be
        // re-checked, or the home-screen app would keep opening an old build.
        c.header(
          "Cache-Control",
          path.includes("/assets/")
            ? "public, max-age=31536000, immutable"
            : "no-cache",
        );
      },
    }),
  );
  return app;
}

/** Listens on 127.0.0.1 only (docs/rules.md, rule 1); `tailscale serve` is the way in. */
export function start(
  dist: string,
  port: number,
): Promise<{ server: ServerType; address: AddressInfo }> {
  return new Promise((resolve, reject) => {
    const server = serve(
      { fetch: createApp(dist).fetch, hostname: "127.0.0.1", port },
      (address) => resolve({ server, address }),
    );
    server.once("error", reject);
  });
}
