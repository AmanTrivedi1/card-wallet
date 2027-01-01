import { supabase } from "@/lib/supabase";
import {
  fetchIsGroupMuted,
  fetchPushSettings,
  savePushSettings,
  setGroupMuted,
} from "@/features/split/notifications/services/push-settings.service";

jest.mock("@/lib/supabase", () => ({ supabase: { from: jest.fn() } }));

const { signal } = new AbortController();

function respond(result: { data?: unknown; error?: unknown }) {
  const answer = { data: null, error: null, ...result };
  const chain: Record<string, jest.Mock> = {
    select: jest.fn(() => chain),
    eq: jest.fn(() => chain),
    abortSignal: jest.fn(() => chain),
    delete: jest.fn(() => chain),
    maybeSingle: jest.fn(async () => answer),
    upsert: jest.fn(async () => answer),
    match: jest.fn(async () => answer),
  };
  jest.mocked(supabase.from).mockReturnValueOnce(chain as never);
  return chain;
}

it("starts with everything on, then returns the saved choices", async () => {
  respond({});
  const everything = { expenses: true, comments: true, payments: true };
  await expect(fetchPushSettings("alice", signal)).resolves.toEqual(everything);
  respond({ data: { ...everything, comments: false } });
  await expect(fetchPushSettings("alice", signal)).resolves.toEqual({
    ...everything,
    comments: false,
  });
});

it("saves the choices for the signed-in person", async () => {
  const { upsert } = respond({});
  await savePushSettings("alice", { expenses: false, comments: true, payments: true });
  expect(upsert).toHaveBeenCalledWith({
    user_id: "alice",
    expenses: false,
    comments: true,
    payments: true,
  });
});

it("mutes and unmutes one group", async () => {
  const row = { user_id: "alice", ledger_id: "goa" };
  const muted = respond({});
  await setGroupMuted("alice", "goa", true);
  expect(muted.upsert).toHaveBeenCalledWith(row, { ignoreDuplicates: true });
  const unmuted = respond({});
  await setGroupMuted("alice", "goa", false);
  expect(unmuted.match).toHaveBeenCalledWith(row);

  respond({ data: { ledger_id: "goa" } });
  await expect(fetchIsGroupMuted("alice", "goa", signal)).resolves.toBe(true);
  respond({});
  await expect(fetchIsGroupMuted("alice", "goa", signal)).resolves.toBe(false);
});

it("never treats a failed request as an answer", async () => {
  const error = { message: "private detail" };
  respond({ error });
  await expect(fetchPushSettings("alice", signal)).rejects.toThrow("unavailable");
  respond({ error });
  await expect(fetchIsGroupMuted("alice", "goa", signal)).rejects.toThrow("unavailable");
  respond({ error });
  await expect(setGroupMuted("alice", "goa", true)).rejects.toThrow("not saved");
});
