import { supabase } from "@/lib/supabase";
import { signOut } from "@/features/auth/services/auth.service";
import { AUTH_FALLBACK_MESSAGES, AUTH_ERROR_MESSAGES } from "@/features/auth/auth.messages";

jest.mock("@/lib/supabase", () => ({ supabase: { auth: { signOut: jest.fn() } } }));
jest.mock("expo-linking", () => ({}));
const logout = jest.mocked(supabase.auth.signOut);

it("reports network failures as a retryable sign-out error", async () => {
  logout.mockRejectedValueOnce(new Error("network failure"));
  await expect(signOut()).resolves.toEqual({ ok: false, error: AUTH_ERROR_MESSAGES.network });
});

it("hides internal error details and allows a later sign-out", async () => {
  logout
    .mockRejectedValueOnce(new Error("internal details"))
    .mockResolvedValueOnce({ error: null });
  await expect(signOut()).resolves.toEqual({ ok: false, error: AUTH_FALLBACK_MESSAGES.signOut });
  await expect(signOut()).resolves.toEqual({ ok: true, data: null });
});
