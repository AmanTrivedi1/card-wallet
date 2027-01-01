import { clearGoogleToken, getGoogleToken } from "@/lib/google-access";
import {
  downloadStatementPdf,
  fetchGmailAddress,
  findStatementEmails,
  GmailAccessError,
} from "@/features/statements/services/gmail.service";

const mockWrite = jest.fn();
jest.mock("@/lib/google-access", () => ({
  clearGoogleToken: jest.fn(),
  getGoogleToken: jest.fn(),
}));
jest.mock("expo-file-system", () => ({
  Paths: { cache: "file:///cache" },
  File: class {
    uri: string;
    constructor(folder: string, name: string) {
      this.uri = `${folder}/${name}`;
    }
    write = (...args: unknown[]) => mockWrite(...args);
  },
}));

const pdfPart = {
  filename: "statement.pdf",
  mimeType: "application/octet-stream",
  body: { attachmentId: "pdf-1", size: 1000 },
};
const email = (id: string, parts: object[]) => ({
  id,
  internalDate: "1767225600000",
  payload: {
    mimeType: "multipart/mixed",
    headers: [{ name: "Subject", value: "Credit card statement" }],
    parts,
  },
});

const fetchMock = jest.fn();
const answer = (body: object, status = 200) =>
  fetchMock.mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });
const requestedUrl = (call: number) => new URL(fetchMock.mock.calls[call]?.[0]);

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getGoogleToken).mockResolvedValue("token");
  globalThis.fetch = fetchMock;
});

it("finds statement emails that arrived after a moment, and never asks for their text", async () => {
  answer({ messages: [{ id: "a" }, { id: "b" }] });
  answer(email("a", [{ mimeType: "multipart/related", parts: [pdfPart] }]));
  answer(email("b", [{ mimeType: "text/html", filename: "" }]));

  await expect(findStatementEmails("me@gmail.com", 1_767_225_600_999)).resolves.toEqual([
    {
      id: "a",
      subject: "Credit card statement",
      receivedAtMs: 1_767_225_600_000,
    },
  ]);
  expect(requestedUrl(0).searchParams.get("q")).toContain("after:1767225600");
  expect(requestedUrl(1).searchParams.get("fields")).not.toMatch(/snippet|raw|data/);
});

it("finds nothing when Gmail answers without a body", async () => {
  fetchMock.mockResolvedValueOnce({
    ok: true,
    status: 204,
    json: async () => JSON.parse(""),
  });
  await expect(findStatementEmails("me@gmail.com", 0)).resolves.toEqual([]);
});

it("saves the PDF in the form the file system reads", async () => {
  answer(email("a", [pdfPart]));
  answer({ data: "JVBERi0-_w" });
  await expect(downloadStatementPdf("me@gmail.com", "a")).resolves.toEqual({
    uri: "file:///cache/gmail-a.pdf",
    name: "statement.pdf",
    emailId: "a",
  });
  expect(mockWrite).toHaveBeenCalledWith("JVBERi0+/w", { encoding: "base64" });
});

it("refuses a PDF that is too large", async () => {
  answer(email("a", [{ ...pdfPart, body: { attachmentId: "pdf-1", size: 30 * 1024 * 1024 } }]));
  await expect(downloadStatementPdf("me@gmail.com", "a")).rejects.toThrow("no PDF");
});

it("keeps the token out of the address and tells ended access from other problems", async () => {
  answer({}, 401);
  await expect(fetchGmailAddress("secret")).rejects.toBeInstanceOf(GmailAccessError);
  expect(requestedUrl(0).href).not.toContain("secret");
  answer({}, 503);
  await expect(fetchGmailAddress("secret")).rejects.not.toBeInstanceOf(GmailAccessError);
});

it("replaces a token that has ended, once", async () => {
  jest.mocked(getGoogleToken).mockResolvedValueOnce("old").mockResolvedValueOnce("new");
  answer({}, 401);
  answer({});
  await expect(findStatementEmails("me@gmail.com", 0)).resolves.toEqual([]);
  expect(clearGoogleToken).toHaveBeenCalledWith("old");

  answer({}, 401);
  answer({}, 401);
  await expect(findStatementEmails("me@gmail.com", 0)).rejects.toBeInstanceOf(GmailAccessError);
});

it("says access has ended when Google wants to ask the person again", async () => {
  jest.mocked(getGoogleToken).mockResolvedValue(null);
  await expect(findStatementEmails("me@gmail.com", 0)).rejects.toBeInstanceOf(GmailAccessError);
  expect(fetchMock).not.toHaveBeenCalled();
});
