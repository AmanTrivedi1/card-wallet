// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const perfectionist = require("eslint-plugin-perfectionist");
const prettierConfig = require("eslint-config-prettier/flat");

const inStrings = (pattern, message) =>
  ["Literal[value=", "TemplateElement[value.raw="].map((node) => ({
    selector: `${node}/${pattern}/]`,
    message,
  }));

const DESIGN_RULES = [
  ...inStrings(
    "(^|\\s|:)-?(p[xytblr]?|m[xytblr]?|gap(-[xy])?)-(\\[|[1-9]|0\\.|px(\\s|$))",
    "Use a spacing token from global.css, such as p-card or gap-space-sm.",
  ),
  // Card artwork and codes set their own letter spacing.
  ...inStrings(
    "^(?!.*tracking-card)(.*\\s)?(font-(body|display)(-medium|-semibold)?(\\s|$)|text-(\\[|2xs|xs|caption|sm|md|base|lg|xl|display-))",
    "Use a text style from global.css, such as type-title or type-body.",
  ),
  ...inStrings(
    "(^|\\s|:)(bg|text|border|fill|stroke|shadow|from|via|to)-(\\[#|black|white|(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9])",
    "Use a theme colour from src/theme/colors.ts, such as bg-card or text-on-artwork.",
  ),
  ...inStrings(
    "^(#[0-9a-fA-F]{3,8}$|rgba?\\()",
    "Use a colour from useTheme().colors. Add new ones to src/theme/colors.ts.",
  ),
  {
    selector: "JSXAttribute[name.name=/^(color|fill|stroke)$/] Literal[value=/^(black|white)$/]",
    message: "Use a colour from useTheme().colors, such as onArtwork.",
  },
  ...inStrings("-\\[[0-9.]+(px|rem|em)\\]", "Use a named size from global.css."),
  // Artwork icons over 40 px are one-offs and set their own size.
  {
    selector: "JSXAttribute[name.name='size'] > JSXExpressionContainer > Literal[value<=40]",
    message: "Use ICON_SIZE from src/theme/icons.ts.",
  },
  {
    selector: "JSXAttribute[name.name='strokeWidth'] > JSXExpressionContainer > Literal[value>1.5]",
    message: "Use ICON_STROKE from src/theme/icons.ts.",
  },
  {
    selector:
      "JSXOpeningElement[name.name='Button'] JSXAttribute[name.name='className'] Literal[value=/(^|\\s)(p[xlr]?|h)-/]",
    message: "Every button shares its padding and height. Use the size prop.",
  },
];

const WORDING_RULES = [
  { pattern: "(^|\\s)(We couldn.t|Could not|Unable to) ", message: 'Start with "Couldn’t".' },
  { pattern: "(^|\\s)(Please|Retry)\\s", message: 'Leave out "Please", and write "Try again".' },
  { pattern: "(^|\\s)Sign (in|out)(\\s|$)", message: 'Write "Log in" or "Log out".' },
  { pattern: "[A-Za-z]'[a-z]", message: "Use the curved apostrophe (’)." },
].flatMap(({ pattern, message }) => [
  ...inStrings(pattern, message),
  { selector: `JSXText[value=/${pattern}/]`, message },
]);

module.exports = defineConfig([
  expoConfig,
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
          paths: ["react-native", "react-native-safe-area-context"].map((name) => ({
            name,
            importNames: ["SafeAreaView"],
            message: "Use Screen, FormScreen or ScreenArea. SafeAreaView makes a new screen jump.",
          })),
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
      "no-restricted-syntax": ["error", ...DESIGN_RULES, ...WORDING_RULES],
    },
  },
  {
    files: ["src/**/*.messages.ts"],
    rules: { "no-restricted-syntax": ["error", ...WORDING_RULES] },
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
