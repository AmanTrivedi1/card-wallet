import { getDocumentAsync } from "expo-document-picker";
import {
  discardStatementFile,
  pickStatementFile,
  readStatementBase64,
} from "@/features/statements/utils/statement-file";

const mockExisting = new Set<string>();
const mockDelete = jest.fn();

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
jest.mock("expo-file-system", () => ({
  Paths: { cache: { uri: "file:///data/app/cache/" } },
  File: class {
    mockUri: string;

    constructor(mockUri: string) {
      this.mockUri = mockUri;
    }

    get exists() {
      return mockExisting.has(this.mockUri);
    }

    delete() {
      mockDelete(this.mockUri);
    }

    async base64() {
      return `base64:${this.mockUri}`;
    }
  },
}));

const mockGetDocument = jest.mocked(getDocumentAsync);
const cachedUri = "file:///data/app/cache/DocumentPicker/abc/statement.pdf";

beforeEach(() => {
  mockExisting.clear();
  mockDelete.mockReset();
  mockGetDocument.mockReset();
});

describe("pickStatementFile", () => {
  it("asks for one PDF copied into the app cache", async () => {
    mockGetDocument.mockResolvedValue({ canceled: true, assets: null });

    await pickStatementFile();

    expect(mockGetDocument).toHaveBeenCalledWith({
      type: "application/pdf",
      copyToCacheDirectory: true,
      multiple: false,
    });
  });

  it("returns null when the user cancels", async () => {
    mockGetDocument.mockResolvedValue({ canceled: true, assets: null });

    await expect(pickStatementFile()).resolves.toBeNull();
  });

  it("returns the picked file's location and name", async () => {
    mockGetDocument.mockResolvedValue({
      canceled: false,
      assets: [{ uri: cachedUri, name: "statement.pdf", size: 100, lastModified: 0 }],
    });

    await expect(pickStatementFile()).resolves.toEqual({ uri: cachedUri, name: "statement.pdf" });
  });
});

describe("discardStatementFile", () => {
  it("deletes the app's cached copy", () => {
    mockExisting.add(cachedUri);

    discardStatementFile({ uri: cachedUri, name: "statement.pdf" });

    expect(mockDelete).toHaveBeenCalledWith(cachedUri);
  });

  it("never deletes files outside the app cache", () => {
    const original = "content://com.android.providers.downloads/document/42";
    mockExisting.add(original);

    discardStatementFile({ uri: original, name: "statement.pdf" });

    expect(mockDelete).not.toHaveBeenCalled();
  });

  it("ignores copies that are already gone or fail to delete", () => {
    discardStatementFile({ uri: cachedUri, name: "statement.pdf" });
    expect(mockDelete).not.toHaveBeenCalled();

    mockExisting.add(cachedUri);
    mockDelete.mockImplementation(() => {
      throw new Error("busy");
    });
    expect(() => discardStatementFile({ uri: cachedUri, name: "statement.pdf" })).not.toThrow();
  });
});

describe("readStatementBase64", () => {
  it("reads the cached copy as base64", async () => {
    await expect(readStatementBase64({ uri: cachedUri, name: "statement.pdf" })).resolves.toBe(
      `base64:${cachedUri}`,
    );
  });
});
