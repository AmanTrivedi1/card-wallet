import { requestGoogleAccess, revokeGoogleAccess } from "@/lib/google-access";
import { forgetGmailConnection, readGmailConnection } from "@/lib/gmail-connection";
import {
  downloadStatementPdf,
  fetchGmailAddress,
  findStatementEmails,
  GmailAccessError,
} from "@/features/statements/services/gmail.service";
import {
  checkGmail,
  connectGmail,
  disconnectGmail,
  downloadFoundStatement,
  finishFoundEmail,
  restoreFoundEmail,
} from "@/features/statements/services/gmail-account.service";

const mockStore = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItemAsync: async (key: string) => mockStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockStore.set(key, value),
  deleteItemAsync: async (key: string) => void mockStore.delete(key),
}));
jest.mock("@/lib/google-access", () => ({
  requestGoogleAccess: jest.fn(),
  revokeGoogleAccess: jest.fn(),
}));
jest.mock("@/features/statements/services/gmail.service", () => ({
  downloadStatementPdf: jest.fn(),
  fetchGmailAddress: jest.fn(),
  findStatementEmails: jest.fn(),
  GmailAccessError: class extends Error {},
}));

const DAY_MS = 24 * 60 * 60 * 1000;
const email = (id: string, receivedAtMs: number) => ({ id, subject: id, receivedAtMs });
const check = (...emails: ReturnType<typeof email>[]) => {
  jest.mocked(findStatementEmails).mockResolvedValueOnce(emails);
  return checkGmail("alice");
};
const foundIds = async () => (await readGmailConnection("alice"))?.found.map(({ id }) => id);

const connect = (email = "me@gmail.com") => {
  jest.mocked(requestGoogleAccess).mockResolvedValueOnce("token");
  jest.mocked(fetchGmailAddress).mockResolvedValueOnce(email);
  return connectGmail("alice");
};

beforeEach(() => {
  jest.useFakeTimers({ now: 1000 });
  jest.clearAllMocks();
  mockStore.clear();
});

it("looks only for statements that arrive after connecting", async () => {
  await expect(connect()).resolves.toBe(true);
  jest.setSystemTime(5000);
  jest.mocked(findStatementEmails).mockResolvedValueOnce([email("a", 2000)]);
  await expect(checkGmail("alice")).resolves.toBe(1);
  expect(findStatementEmails).toHaveBeenCalledWith("me@gmail.com", 1000);
  await expect(readGmailConnection("alice")).resolves.toMatchObject({ checkedAtMs: 5000 });
});

it("saves nothing when the person leaves Google's page", async () => {
  jest.mocked(requestGoogleAccess).mockResolvedValueOnce(null);
  await expect(connectGmail("alice")).resolves.toBe(false);
  expect(mockStore.size).toBe(0);
});

it("keeps the start date when the same account reconnects, and starts again for another", async () => {
  await connect();
  jest.setSystemTime(9000);
  await connect();
  await expect(readGmailConnection("alice")).resolves.toMatchObject({ connectedAtMs: 1000 });
  await connect("other@gmail.com");
  await expect(readGmailConnection("alice")).resolves.toMatchObject({ connectedAtMs: 9000 });
});

it("remembers that access has ended until the next connection", async () => {
  await connect();
  jest.mocked(findStatementEmails).mockRejectedValueOnce(new GmailAccessError());
  await expect(checkGmail("alice")).rejects.toThrow();
  await expect(readGmailConnection("alice")).resolves.toMatchObject({ hasAccessEnded: true });
  await connect();
  await expect(readGmailConnection("alice")).resolves.toMatchObject({ hasAccessEnded: false });
});

it("doesn't bring the connection back after a logout during a check", async () => {
  await connect();
  jest.mocked(findStatementEmails).mockImplementationOnce(async () => {
    await forgetGmailConnection();
    return [];
  });
  await checkGmail("alice");
  await expect(readGmailConnection("alice")).resolves.toBeNull();
});

it("never shows one person's Gmail to another", async () => {
  await connect();
  await expect(readGmailConnection("bob")).resolves.toBeNull();
});

it("forgets the account even when Google can't be reached", async () => {
  await connect();
  const connection = await readGmailConnection("alice");
  jest.mocked(revokeGoogleAccess).mockRejectedValueOnce(new Error("offline"));
  await disconnectGmail(connection!);
  expect(mockStore.size).toBe(0);
});

it("lists each statement once, and never again after it was added or hidden", async () => {
  await connect();
  await expect(check(email("a", 2000), email("b", 3000))).resolves.toBe(2);
  await expect(check(email("a", 2000), email("b", 3000))).resolves.toBe(0);
  await finishFoundEmail("alice", "a");
  await expect(check(email("a", 2000), email("b", 3000), email("c", 4000))).resolves.toBe(1);
  await expect(foundIds()).resolves.toEqual(["c", "b"]);
});

it("searches a little further back than the last check, and forgets older finished ones", async () => {
  await connect();
  await check(email("a", 2000));
  await finishFoundEmail("alice", "a");
  jest.setSystemTime(10 * DAY_MS);
  await check();
  jest.setSystemTime(20 * DAY_MS);
  await check();
  expect(findStatementEmails).toHaveBeenLastCalledWith("me@gmail.com", 7 * DAY_MS);
  await expect(readGmailConnection("alice")).resolves.toMatchObject({ found: [], handled: [] });
});

it("downloads only a statement that is on the list", async () => {
  await connect();
  await check(email("a", 2000));
  await downloadFoundStatement("alice", "a");
  expect(downloadStatementPdf).toHaveBeenCalledWith("me@gmail.com", "a");
  await expect(downloadFoundStatement("alice", "other")).rejects.toThrow("no longer");
  await expect(downloadFoundStatement("bob", "a")).rejects.toThrow("no longer");
});

it("opens a connection saved before found statements were kept", async () => {
  await connect();
  const { found, handled, ...older } = JSON.parse(mockStore.get("gmail-connection")!);
  mockStore.set("gmail-connection", JSON.stringify(older));
  expect([found, handled]).toEqual([[], []]);
  await expect(readGmailConnection("alice")).resolves.toMatchObject({ found: [], handled: [] });
});

it("puts a hidden statement back where it was", async () => {
  await connect();
  await check(email("b", 3000), email("a", 2000));
  await finishFoundEmail("alice", "b");
  await restoreFoundEmail("alice", email("b", 3000));
  await expect(foundIds()).resolves.toEqual(["b", "a"]);
  await expect(check(email("b", 3000), email("a", 2000))).resolves.toBe(0);
});

it("keeps a statement from an earlier month until it is added or hidden", async () => {
  await connect();
  await check(email("a", 2000));
  jest.setSystemTime(60 * DAY_MS);
  await check(email("b", 59 * DAY_MS));
  await expect(foundIds()).resolves.toEqual(["b", "a"]);
});

it("keeps both changes when two happen at the same moment", async () => {
  await connect();
  await check(email("a", 2000), email("b", 3000), email("c", 4000));
  await Promise.all([finishFoundEmail("alice", "a"), finishFoundEmail("alice", "b")]);
  await expect(foundIds()).resolves.toEqual(["c"]);
});
