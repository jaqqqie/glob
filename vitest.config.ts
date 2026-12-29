import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Remove once the first test exists, so an empty run fails.
    passWithNoTests: true,
  },
});
