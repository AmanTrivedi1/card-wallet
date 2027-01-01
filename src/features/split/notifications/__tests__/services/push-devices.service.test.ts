import { supabase } from "@/lib/supabase";
import { registerPushDevice } from "@/features/split/notifications/services/push-devices.service";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const respond = (error: unknown) =>
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ error }) });
const { signal } = new AbortController();

it("saves the phone for the signed-in user and hides server errors", async () => {
  respond(null);
  await registerPushDevice("alice", "token", signal);
  expect(supabase.rpc).toHaveBeenCalledWith("register_push_device", {
    p_user: "alice",
    p_token: "token",
  });
  respond({ message: "private detail" });
  await expect(registerPushDevice("alice", "token", signal)).rejects.toThrow(
    "Phone registration unavailable",
  );
});
