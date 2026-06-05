import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const FRONTEND_ROOT = join(dirname(fileURLToPath(import.meta.url)));

/** Webpack aliases matching frontend/tsconfig.json (used by bundle() — not remotion.config.ts). */
export function webpackOverride(config) {
  return {
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...(config.resolve?.alias ?? {}),
        "@": join(FRONTEND_ROOT, "src"),
        "@tutorial-generator/shared": join(
          FRONTEND_ROOT,
          "..",
          "packages",
          "shared",
          "src",
          "index.ts",
        ),
      },
    },
  };
}
