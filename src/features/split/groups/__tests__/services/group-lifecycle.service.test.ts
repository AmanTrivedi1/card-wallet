import {
  removeMember,
  setGroupDeleted,
} from "@/features/split/groups/services/group-lifecycle.service";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));
const signal = new AbortController().signal;
const change = { groupId: "group", revision: 4, deleted: true };
function respond(error: unknown = null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ error }) });
}

it("sends the member and the wanted group state", async () => {
  respond();
  await expect(removeMember("me", "group", "them", signal)).resolves.toEqual({ ok: true });
  expect(supabase.rpc).toHaveBeenLastCalledWith("remove_split_member", {
    p_user: "me",
    p_group: "group",
    p_member: "them",
  });
  respond();
  await expect(setGroupDeleted("me", change, signal)).resolves.toEqual({ ok: true });
  expect(supabase.rpc).toHaveBeenLastCalledWith("set_split_group_deleted", {
    p_user: "me",
    p_group: "group",
    p_revision: 4,
    p_deleted: true,
  });
});

it.each([
  ["PT423", "unsettled"],
  ["PT409", "changed"],
  ["42501", "unavailable"],
  ["22023", "invalid"],
])("reports refusal %s as %s", async (code, error) => {
  respond({ code });
  await expect(removeMember("me", "group", "them", signal)).resolves.toEqual({ ok: false, error });
});

it("treats an unknown failure as uncertain without exposing the backend message", async () => {
  respond({ code: "", message: "sensitive" });
  await expect(setGroupDeleted("me", change, signal)).rejects.toThrow("Change not confirmed");
});
