import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    environmentOptions: {
      jsdom: { url: "http://localhost:3000" },
    },
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      thresholds: {
        statements: 80,
        branches: 70,
        functions: 90,
        lines: 90,
      },
      include: [
        "src/stores/cart.ts",
        "src/lib/validations/checkout.ts",
        "src/lib/validations/login.ts",
        "src/lib/utils.ts",
      ],
      exclude: ["src/lib/utils/format-date.ts"],
    },
  },
});
