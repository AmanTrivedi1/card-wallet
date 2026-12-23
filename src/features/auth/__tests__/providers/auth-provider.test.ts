import { supabase } from "@/lib/supabase";
import { cancelScheduledNotifications } from "@/lib/notifications";
import { AuthProvider } from "@/features/auth/providers/auth-provider";

const mockSetters: jest.Mock[] = [];
let mockCleanup: (() => void) | undefined;
const unsubscribe = jest.fn();

jest.mock("@/lib/supabase", () => ({ supabase: { auth: { onAuthStateChange: jest.fn() } } }));
jest.mock("@/lib/notifications", () => ({
  cancelScheduledNotifications: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@/features/auth/hooks/use-supabase-auto-refresh", () => ({
  useSupabaseAutoRefresh: jest.fn(),
}));
// Exercise the auth listener without mounting native screens.
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: (value: unknown) => {
    const setter = jest.fn();
    mockSetters.push(setter);
    return [value, setter];
  },
  useEffect: (effect: () => () => void) => {
    mockCleanup = effect();
  },
}));

it("follows every auth event and clears reminders when the account changes", () => {
  jest
    .mocked(supabase.auth.onAuthStateChange)
    .mockReturnValue({ data: { subscription: { unsubscribe } } } as never);
  AuthProvider({ children: null });
  const emit = jest.mocked(supabase.auth.onAuthStateChange).mock.calls[0][0] as (
    event: string,
    session: { user: { id: string } } | null,
  ) => void;
  const [setSession, setIsLoading, setIsRecoveryPending] = mockSetters;
  const alice = { user: { id: "alice" } };

  emit("INITIAL_SESSION", alice);
  expect(setSession).toHaveBeenLastCalledWith(alice);
  expect(setIsLoading).toHaveBeenCalledWith(false);
  emit("TOKEN_REFRESHED", alice);
  expect(cancelScheduledNotifications).not.toHaveBeenCalled();

  emit("PASSWORD_RECOVERY", alice);
  expect(setIsRecoveryPending).toHaveBeenLastCalledWith(true);
  emit("USER_UPDATED", alice);
  expect(setIsRecoveryPending).toHaveBeenLastCalledWith(false);

  emit("SIGNED_IN", { user: { id: "bob" } });
  expect(cancelScheduledNotifications).toHaveBeenCalledTimes(1);
  emit("SIGNED_OUT", null);
  expect(cancelScheduledNotifications).toHaveBeenCalledTimes(2);
  expect(setSession).toHaveBeenLastCalledWith(null);

  mockCleanup?.();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});
