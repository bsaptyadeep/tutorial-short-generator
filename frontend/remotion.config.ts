import path from "node:path";
import { fileURLToPath } from "node:url";
import type { WebpackOverrideFn } from "@remotion/bundler";
import { Config } from "@remotion/cli/config";

const frontendRoot = path.dirname(fileURLToPath(import.meta.url));

const webpackOverride: WebpackOverrideFn = (config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: {
      ...(config.resolve?.alias ?? {}),
      "@": path.join(frontendRoot, "src"),
      "@tutorial-generator/shared": path.join(
        frontendRoot,
        "..",
        "packages",
        "shared",
        "src",
        "index.ts",
      ),
    },
  },
});

Config.overrideWebpackConfig(webpackOverride);
Config.setEntryPoint("./src/remotion/entry.tsx");
