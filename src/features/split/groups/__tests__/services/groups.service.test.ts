import { supabase } from "@/lib/supabase";
import { saveGroup } from "@/features/split/groups/services/groups.service";

jest.mock("@/lib/supabase", () => ({ supabase: { rpc: jest.fn() } }));

const input = { name: "Test", type: "home", start: "", end: "" } as const;
const id = "10000000-0000-4000-8000-000000000001";
const signal = new AbortController().signal;

function respond(data: unknown, error: { code: string } | null) {
  (supabase.rpc as jest.Mock).mockReturnValueOnce({ abortSignal: async () => ({ data, error }) });
}

it("submits an edit against the revision originally opened", async () => {
  respond(id, null);
  const original = { ...input, id, isDeleted: false, revision: 3 };
  await expect(saveGroup("owner", "request", input, original, signal)).resolves.toEqual({
    ok: true,
    id,
  });
  expect(supabase.rpc).toHaveBeenCalledWith(
    "save_split_group",
    expect.objectContaining({
      p_group_id: id,
      p_revision: 3,
      p_request_id: "request",
      p_expected_user: "owner",
      p_start: null,
      p_end: null,
    }),
  );
});

it.each([
  ["PT409", "changed"],
  ["42501", "unavailable"],
  ["23514", "invalid"],
])("handles %s without exposing server errors", async (code, error) => {
  respond(null, { code });
  await expect(saveGroup("owner", "request", input, undefined, signal)).resolves.toEqual({
    ok: false,
    error,
  });
});

it("treats a lost answer as unknown, not as a refusal", async () => {
  respond(null, { code: "" });
  await expect(saveGroup("owner", "request", input, undefined, signal)).rejects.toThrow(
    "Group not confirmed",
  );
});

it("rejects a malformed success before navigation", async () => {
  respond("invalid", null);
  await expect(saveGroup("owner", "request", input, undefined, signal)).rejects.toThrow();
});
