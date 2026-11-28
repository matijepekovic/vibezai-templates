import js from "@eslint/js";
import tseslint from "typescript-eslint";

const FEATURE_INTERNALS = {
  group: ["**/features/*/*", "!**/features/*/index", "!**/features/*/client"],
  message: "Import a feature only through its public index.ts (server) or client.ts (browser).",
};

const SERVER_CODE = {
  group: [
    "hono",
    "hono/*",
    "zod",
    "cloudflare:*",
    "better-auth",
    "better-auth/*",
    "kysely",
    "**/auth/server/*",
    "**/auth/settings",
    "**/shared/db",
    "**/shared/feature",
    "**/shared/fields",
    "**/shared/json",
    "**/shared/platform",
    "**/shared/validation",
    "./index",
    "./server/*",
    "./settings",
    "./data",
    "./logic",
    "./routes",
    "../index",
    "../server/*",
    "../settings",
    "../data",
    "../logic",
    "../routes",
  ],
  allowTypeImports: true,
  message: "Server code never goes in the browser. Use `import type`, or call the feature's API.",
};

const SERVER_FEATURE_INDEX = {
  regex: "features/[^/]+(/index)?$",
  allowTypeImports: true,
  message: "Browser code imports a feature through its client.ts, not its index.ts.",
};

const SERVER_AUTH_INDEX = {
  regex: "(^|/)auth(/index)?$",
  allowTypeImports: true,
  message: "Browser code imports sign-in through auth/client.ts, not auth/index.ts.",
};

const BROWSER_FILES = [
  "**/*.tsx",
  "app/features.client.ts",
  "shared/client/**",
  "auth/client.ts",
  "auth/api.ts",
  "auth/screens/**",
  "features/*/client.ts",
  "features/*/api.ts",
  "features/*/paths.ts",
  "features/*/screens/**",
];

export default tseslint.config(
  { ignores: ["node_modules", "public"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "no-console": "error",
      "max-lines": ["error", { max: 300 }],
      "max-lines-per-function": ["error", { max: 50 }],
      "@typescript-eslint/no-restricted-imports": ["error", { patterns: [FEATURE_INTERNALS] }],
    },
  },
  {
    files: BROWSER_FILES,
    rules: {
      "@typescript-eslint/no-restricted-imports": ["error", { patterns: [FEATURE_INTERNALS, SERVER_CODE, SERVER_FEATURE_INDEX, SERVER_AUTH_INDEX] }],
    },
  },
  {
    files: ["**/*.test.ts", "**/*.test.tsx"],
    rules: { "max-lines-per-function": "off" },
  },
);
