import { z } from "zod";

/*
 * Reads and validates environment variables once, at startup, so a missing or
 * wrong value fails loudly instead of causing confusing errors later.
 *
 * Only EXPO_PUBLIC_* variables reach the app, and they are bundled into it in
 * plain text: never put secrets here. Values come from the root .env file;
 * restart Metro after changing it. See .env.example.
 */

const envSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: z.url({
    error: "EXPO_PUBLIC_SUPABASE_URL must be your Supabase project URL.",
  }),
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string({ error: "Missing EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY." })
    .min(1, "Missing EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.")
    .refine(
      (key) => !key.startsWith("sb_secret_"),
      "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY is a secret key. Use the publishable key instead.",
    ),
});

// Expo only inlines env vars accessed as `process.env.NAME`, so list each one.
const result = envSchema.safeParse({
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
});

if (!result.success) {
  const problems = result.error.issues.map((issue) => `- ${issue.message}`).join("\n");
  throw new Error(
    `Invalid environment configuration:\n${problems}\nCheck the root .env file and restart Metro.`,
  );
}

export const env = result.data;
