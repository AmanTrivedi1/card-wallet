import { readSharedContent } from "@/lib/shared-content";
import {
  hasSharedStatement,
  receiveSharedStatement,
  takeSharedStatement,
} from "@/features/statements/services/shared-statement.service";

jest.mock("expo-crypto", () => ({ randomUUID: () => "id" }));
jest.mock("@/lib/shared-content", () => ({ readSharedContent: jest.fn() }));
jest.mock("expo-file-system", () => ({
  Paths: { cache: "file:///cache" },
  File: class {
    uri: string;
    constructor(...parts: string[]) {
      this.uri = parts.join("/");
    }
    async move(destination: { uri: string }) {
      this.uri = destination.uri;
    }
  },
}));

const share = (...shared: object[]) =>
  jest.mocked(readSharedContent).mockImplementationOnce((read) => read(shared as never));

it("moves the PDF out of the folder that is about to be deleted, and gives it once", async () => {
  share({ contentUri: "file:///cache/expo-sharing/a/June.pdf", originalName: "June.pdf" });
  receiveSharedStatement();
  expect(hasSharedStatement()).toBe(true);
  await expect(takeSharedStatement()).resolves.toEqual({
    uri: "file:///cache/shared-id.pdf",
    name: "June.pdf",
  });
  expect(hasSharedStatement()).toBe(false);
  await expect(takeSharedStatement()).resolves.toBeNull();
});

it("fails when the shared file is missing", async () => {
  share();
  receiveSharedStatement();
  await expect(takeSharedStatement()).rejects.toThrow();
});
