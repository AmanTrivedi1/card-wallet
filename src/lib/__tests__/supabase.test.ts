import { supabase } from "@/lib/supabase";
import { createClient } from "@supabase/supabase-js";

jest.mock("@/lib/pkce-crypto", () => ({}));
jest.mock("react-native-url-polyfill/auto", () => ({}));
jest.mock("@/lib/auth-storage", () => ({ authStorage: {} }));
jest.mock("@/lib/env", () => ({ env: {} }));
jest.mock("@supabase/supabase-js", () => ({
  createClient: jest.fn(() => ({ auth: { getUser: jest.fn(), signOut: jest.fn() } })),
  isAuthApiError: (error: unknown) => error !== null,
}));

const appFetch = jest.mocked(createClient).mock.calls[0]?.[2]?.global?.fetch as typeof fetch;
const server = jest.spyOn(globalThis, "fetch");
const getUser = supabase.auth.getUser as jest.Mock;
const settle = () => new Promise(setImmediate);

async function request(path: string, status: number) {
  server.mockResolvedValueOnce({ status } as Response);
  await appFetch(`https://example.com${path}`);
  await settle();
}

beforeEach(() => jest.clearAllMocks());

it("asks who is logged in only when a data request refuses the login", async () => {
  getUser.mockResolvedValue({ error: null });
  await request("/rest/v1/payment_cards", 200);
  await request("/auth/v1/token", 401);
  expect(getUser).not.toHaveBeenCalled();
  await request("/rest/v1/payment_cards", 401);
  expect(getUser).toHaveBeenCalledTimes(1);
  expect(supabase.auth.signOut).not.toHaveBeenCalled();
});

it("logs out when the account is deleted, and stays logged in after a server problem", async () => {
  getUser.mockResolvedValue({ error: { code: "unexpected_failure" } });
  await request("/rest/v1/payment_cards", 401);
  expect(supabase.auth.signOut).not.toHaveBeenCalled();
  getUser.mockResolvedValue({ error: { code: "user_not_found" } });
  await request("/rest/v1/payment_cards", 401);
  expect(supabase.auth.signOut).toHaveBeenCalledWith({ scope: "local" });
});
