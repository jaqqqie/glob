import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createApp, start } from "./app.ts";
import { openDb } from "./db.ts";

const db = openDb(":memory:");

let root: string;
let dist: string;

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "glob-"));
  dist = join(root, "dist");
  mkdirSync(join(dist, "assets"), { recursive: true });
  writeFileSync(join(dist, "index.html"), "page");
  writeFileSync(join(dist, "assets/app-abc123.js"), "script");
  writeFileSync(join(root, "secret.txt"), "secret");
});

afterAll(() => rmSync(root, { recursive: true }));

test("listens on loopback only", async () => {
  const { server, address } = await start({ dist, db }, 0);
  try {
    expect(address.address).toBe("127.0.0.1");
    const res = await fetch(`http://127.0.0.1:${address.port}/`);
    expect(await res.text()).toBe("page");
  } finally {
    server.close();
  }
});

test("the page is re-checked on every open; hashed assets are not", async () => {
  const app = createApp({ dist, db });
  const page = await app.request("/");
  const asset = await app.request("/assets/app-abc123.js");
  expect(page.headers.get("Cache-Control")).toBe("no-cache");
  expect(asset.headers.get("Cache-Control")).toContain("immutable");
});

test("serves nothing outside the built page", async () => {
  const app = createApp({ dist, db });
  expect((await app.request("/nope")).status).toBe(404);
  expect((await app.request("/..%2fsecret.txt")).status).toBe(404);
});

test("the page's data comes back even with nothing collected yet", async () => {
  const res = await createApp({ dist, db }).request("/api/page");
  expect(res.headers.get("Cache-Control")).toBe("no-store");
  expect(await res.json()).toMatchObject({
    edition: null,
    weather: null,
    streak: 0,
    results: [],
  });
});

test("results are saved from JSON only", async () => {
  const app = createApp({ dist, db });
  const { today } = await (await app.request("/api/page")).json();
  const body = JSON.stringify({
    game: "five",
    day: today,
    won: true,
    detail: "",
  });
  const post = (type: string, text = body) =>
    app.request("/api/results", {
      method: "POST",
      headers: { "Content-Type": type },
      body: text,
    });
  expect((await post("text/plain")).status).toBe(415);
  expect((await post("application/json", "{")).status).toBe(400);
  expect(await (await post("application/json")).json()).toMatchObject({
    streak: 1,
    results: [{ game: "five" }],
  });
});
