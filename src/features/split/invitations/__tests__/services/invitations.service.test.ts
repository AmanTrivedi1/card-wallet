import {
  respondToInvite,
  fetchConnections,
  fetchMembers,
  issueInvite,
} from "@/features/split/invitations/services/invitations.service";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const signal = new AbortController().signal;
const actor = "10000000-0000-4000-8000-000000000001";
const id = "10000000-0000-4000-8000-000000000002";
function respond(data: unknown, error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}
it("binds an inbox action to the unlocked account and excludes a share token", async () => {
  respond({ status: "accepted", group_id: id });
  await expect(respondToInvite(actor, signal, { id }, "accept")).resolves.toEqual({
    status: "accepted",
    group_id: id,
  });
  expect(supabase.rpc).toHaveBeenCalledWith("respond_split_invite", {
    p_user: actor,
    p_id: id,
    p_token: null,
    p_action: "accept",
  });
});
it("returns no shareable invitation when a request is already pending", async () => {
  respond(null);
  const values = { name: "Guest", email: "guest@example.test" };
  await expect(issueInvite(actor, signal, values, "a".repeat(64))).resolves.toBeNull();
});
it("requires the inviter and joining identity for preview", async () => {
  respond({ status: "pending", group_name: "Trip" });
  await expect(respondToInvite(actor, signal, { id }, "review")).rejects.toThrow();
});
it("discards unexpected private fields in a denied response", async () => {
  respond({ status: "wrong_recipient", inviter: "Hidden", group_name: "Trip" });
  await expect(
    respondToInvite(actor, signal, { token: "ab".repeat(32) }, "review"),
  ).resolves.toEqual({ status: "wrong_recipient" });
});
it("clears inaccessible members but distinguishes a temporary request failure", async () => {
  respond(null, { code: "42501" });
  await expect(fetchMembers(actor, signal, id)).resolves.toEqual([]);
  respond(null, { code: "503" });
  await expect(fetchMembers(actor, signal, id)).rejects.toThrow("Split request failed");
});
it("keeps backend errors out of the inbox", async () => {
  respond(null, { message: "sensitive" });
  await expect(fetchConnections(actor, signal)).rejects.toThrow("Split request failed");
});
it("does not submit after vault lock", async () => {
  const controller = new AbortController();
  controller.abort();
  await expect(respondToInvite(actor, controller.signal, { id }, "accept")).rejects.toThrow(
    "Cancelled",
  );
});
