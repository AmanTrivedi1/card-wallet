// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierConfig = require("eslint-config-prettier/flat");
const perfectionist = require("eslint-plugin-perfectionist");

module.exports = defineConfig([
  expoConfig,
  // Turns off style rules that Prettier handles.
  prettierConfig,
  {
    ignores: [
      "dist/*",
      ".expo/*",
      "android/*",
      "ios/*",
      "supabase/functions/*",
      "src/features/statements/pdf/pdf-host.generated.ts",
    ],
  },
  {
    plugins: { perfectionist },
    rules: {
      // Shortest import first. Side-effect imports keep their place because their order matters.
      "perfectionist/sort-imports": [
        "warn",
        { type: "line-length", order: "asc", groups: [], newlinesBetween: 0 },
      ],
      // Use "./" within a folder and "@/" everywhere else (see docs/architecture/architecture.md §5.2).
      // CSS is exempt: global.css lives outside src/, where "@/" can't reach.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^\\.\\./(?!.*\\.css$)",
              message: 'Use the "@/" alias instead of "../".',
            },
          ],
        },
      ],
      // Generic UI must not depend on feature code.
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./src/components",
              from: "./src/features",
              message: "components/ must stay generic: move shared code out of features/.",
            },
          ],
        },
      ],
      "react/no-multi-comp": "error",
      "import/no-cycle": "error",
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    // Needed by the rules that read types, such as no-floating-promises.
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      // Async press and submit handlers are fine; they handle their own errors.
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: false }],
      // Existing uses are listed in eslint-suppressions.json. New ones fail.
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
    },
  },
  {
    files: ["src/**/*.tsx"],
    ignores: ["**/__tests__/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...["Literal[value=", "TemplateElement[value.raw="].map((node) => ({
          selector: `${node}/(^|\\s|:)-?(p[xytblr]?|m[xytblr]?|gap(-[xy])?)-(\\[|[1-9]|0\\.|px(\\s|$))/]`,
          message: "Use a spacing token from global.css, such as p-card or gap-space-sm.",
        })),
        // Card artwork and codes set their own letter spacing.
        ...["Literal[value=", "TemplateElement[value.raw="].map((node) => ({
          selector: `${node}/^(?!.*tracking-card)(.*\\s)?(font-(body|display)(-medium|-semibold)?(\\s|$)|text-(\\[|2xs|xs|caption|sm|md|base|lg|xl|display-))/]`,
          message: "Use a text style from global.css, such as type-title or type-body.",
        })),
      ],
    },
  },
  {
    // Components render and handle taps. A hook in the feature calls the service.
    files: ["src/app/**/*.tsx", "src/**/components/**/*.tsx"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "/services/|^@/lib/supabase$",
              message: "Call the service from a hook in the feature.",
              allowTypeImports: true,
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/__tests__/**"],
    rules: { "@typescript-eslint/no-non-null-assertion": "off" },
  },
]);
