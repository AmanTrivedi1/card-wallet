import { supabase } from "@/lib/supabase";
import { AUTH_FALLBACK_MESSAGES, AUTH_ERROR_MESSAGES } from "@/features/auth/auth.messages";
import {
  completeAuthLink,
  sendPasswordRecovery,
  signIn,
  signOut,
  signUp,
  updateName,
} from "@/features/auth/services/auth.service";

jest.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      signOut: jest.fn(),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      exchangeCodeForSession: jest.fn(),
      verifyOtp: jest.fn(),
      updateUser: jest.fn(),
    },
  },
}));
jest.mock("expo-linking", () => ({ createURL: (path: string) => "cardwallet://" + path }));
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
  expect(logout).toHaveBeenLastCalledWith({ scope: "local" });
});

it("signs in with a trimmed email and returns only the user and session", async () => {
  const data = { user: { id: "me" }, session: { access_token: "token" }, weakPassword: null };
  jest
    .mocked(supabase.auth.signInWithPassword)
    .mockResolvedValueOnce({ data, error: null } as never);
  await expect(signIn(" me@example.com ", "password")).resolves.toEqual({
    ok: true,
    data: { user: data.user, session: data.session },
  });
  expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
    email: "me@example.com",
    password: "password",
  });
});

it("sends sign-up and recovery emails back to the app", async () => {
  const data = { user: null, session: null };
  jest.mocked(supabase.auth.signUp).mockResolvedValueOnce({ data, error: null } as never);
  await signUp({ fullName: " Test ", email: "me@example.com", password: "password" });
  expect(supabase.auth.signUp).toHaveBeenCalledWith(
    expect.objectContaining({
      options: { data: { full_name: "Test" }, emailRedirectTo: "cardwallet://callback" },
    }),
  );

  jest.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValueOnce({ data: {}, error: null });
  await expect(sendPasswordRecovery("me@example.com")).resolves.toEqual({ ok: true, data: null });
  expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith("me@example.com", {
    redirectTo: "cardwallet://callback",
  });
});

it("accepts both kinds of email link and refuses anything else", async () => {
  jest.mocked(supabase.auth.exchangeCodeForSession).mockResolvedValue({ error: null } as never);
  jest.mocked(supabase.auth.verifyOtp).mockResolvedValue({ error: null } as never);

  await completeAuthLink("cardwallet://callback?code=abc");
  expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith("abc");
  await completeAuthLink("cardwallet://callback?token_hash=hash&type=recovery");
  expect(supabase.auth.verifyOtp).toHaveBeenCalledWith({ token_hash: "hash", type: "recovery" });
  await expect(completeAuthLink("cardwallet://callback")).resolves.toEqual({
    ok: false,
    error: AUTH_ERROR_MESSAGES.invalidLink,
  });
});

it("changes only the name, and says when it could not", async () => {
  const update = jest.mocked(supabase.auth.updateUser);
  update.mockResolvedValueOnce({ data: {}, error: null } as never);
  await expect(updateName("Priya Verma")).resolves.toEqual({ ok: true, data: null });
  expect(update).toHaveBeenCalledWith({ data: { full_name: "Priya Verma" } });
  update.mockRejectedValueOnce(new Error("internal details"));
  await expect(updateName("Priya Verma")).resolves.toEqual({
    ok: false,
    error: AUTH_FALLBACK_MESSAGES.updateName,
  });
});
