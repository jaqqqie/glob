import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createApp, start } from "./app.ts";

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
  const { server, address } = await start(dist, 0);
  try {
    expect(address.address).toBe("127.0.0.1");
    const res = await fetch(`http://127.0.0.1:${address.port}/`);
    expect(await res.text()).toBe("page");
  } finally {
    server.close();
  }
});

test("the page is re-checked on every open; hashed assets are not", async () => {
  const app = createApp(dist);
  const page = await app.request("/");
  const asset = await app.request("/assets/app-abc123.js");
  expect(page.headers.get("Cache-Control")).toBe("no-cache");
  expect(asset.headers.get("Cache-Control")).toContain("immutable");
});

test("serves nothing outside the built page", async () => {
  const app = createApp(dist);
  expect((await app.request("/nope")).status).toBe(404);
  expect((await app.request("/..%2fsecret.txt")).status).toBe(404);
});
