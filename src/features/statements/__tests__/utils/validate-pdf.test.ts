import { MAX_STATEMENT_FILE_BYTES } from "@/features/statements/statements.constants";
import {
  getPdfFileError,
  hasPdfHeader,
  validatePdfFile,
} from "@/features/statements/utils/validate-pdf";

type MockStoredFile = { size: number; bytes: Uint8Array; failOpen?: boolean };

const mockStore = new Map<string, MockStoredFile>();
const mockClose = jest.fn();

jest.mock("expo-file-system", () => ({
  FileMode: { ReadOnly: "r" },
  File: class {
    mockUri: string;

    constructor(mockUri: string) {
      this.mockUri = mockUri;
    }

    get exists() {
      return mockStore.has(this.mockUri);
    }

    open() {
      const stored = mockStore.get(this.mockUri);
      if (!stored || stored.failOpen) {
        throw new Error("Cannot open");
      }
      return {
        size: stored.size,
        readBytes: async (length: number) => stored.bytes.slice(0, length),
        close: mockClose,
      };
    }
  },
}));

const encode = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0));
const picked = { uri: "file:///cache/statement.pdf", name: "statement.pdf" };

beforeEach(() => {
  mockStore.clear();
  mockClose.mockClear();
});

describe("hasPdfHeader", () => {
  it("finds the header at the start or after leading bytes in the first kilobyte", () => {
    expect(hasPdfHeader(encode("%PDF-1.7\n"))).toBe(true);
    expect(hasPdfHeader(encode(`${" ".repeat(500)}%PDF-1.4`))).toBe(true);
  });

  it("rejects missing, partial or late headers", () => {
    expect(hasPdfHeader(encode("PK\u0003\u0004 zip"))).toBe(false);
    expect(hasPdfHeader(encode("%PD"))).toBe(false);
    expect(hasPdfHeader(new Uint8Array())).toBe(false);
    expect(hasPdfHeader(encode(`${" ".repeat(1024)}%PDF-1.4`))).toBe(false);
  });
});

describe("getPdfFileError", () => {
  const header = encode("%PDF-1.7");

  it.each([
    [0, header, "empty"],
    [MAX_STATEMENT_FILE_BYTES + 1, header, "tooLarge"],
    [2048, encode("hello"), "notPdf"],
    [MAX_STATEMENT_FILE_BYTES, header, null],
  ] as const)("size %i returns %s", (size, bytes, expected) => {
    expect(getPdfFileError(size, bytes)).toBe(expected);
  });
});

describe("validatePdfFile", () => {
  it("returns the checked file with its real size and closes the handle", async () => {
    mockStore.set(picked.uri, { size: 179_098, bytes: encode("%PDF-1.7 rest") });

    await expect(validatePdfFile(picked)).resolves.toEqual({
      ok: true,
      file: { ...picked, sizeBytes: 179_098 },
    });
    expect(mockClose).toHaveBeenCalledTimes(1);
  });

  it("rejects a renamed non-PDF file", async () => {
    mockStore.set(picked.uri, { size: 40, bytes: encode("just some text") });

    await expect(validatePdfFile(picked)).resolves.toEqual({ ok: false, error: "notPdf" });
    expect(mockClose).toHaveBeenCalledTimes(1);
  });

  it("rejects empty and oversized files by their real size", async () => {
    mockStore.set(picked.uri, { size: 0, bytes: new Uint8Array() });
    await expect(validatePdfFile(picked)).resolves.toEqual({ ok: false, error: "empty" });

    mockStore.set(picked.uri, { size: MAX_STATEMENT_FILE_BYTES + 1, bytes: encode("%PDF-1.7") });
    await expect(validatePdfFile(picked)).resolves.toEqual({ ok: false, error: "tooLarge" });
  });

  it("reports missing or unreadable files", async () => {
    await expect(validatePdfFile(picked)).resolves.toEqual({ ok: false, error: "unreadable" });

    mockStore.set(picked.uri, { size: 10, bytes: encode("%PDF-"), failOpen: true });
    await expect(validatePdfFile(picked)).resolves.toEqual({ ok: false, error: "unreadable" });
  });
});
