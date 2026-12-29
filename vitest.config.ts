import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Editions follow the server's own time.
    env: { TZ: "America/Chicago" },
    include: ["{server,shared,web}/**/*.test.{ts,tsx}"],
  },
});
