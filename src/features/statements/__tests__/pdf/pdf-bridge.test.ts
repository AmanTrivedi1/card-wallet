import { parseHostMessage } from "@/features/statements/pdf/pdf-bridge";
import {
  MAX_PAGE_TEXT_ITEMS,
  MAX_PDF_HOST_MESSAGE_LENGTH,
  MAX_STATEMENT_PAGES,
  MAX_TEXT_ITEM_LENGTH,
} from "@/features/statements/statements.constants";

const item = { text: "SAMPLE STORE", x: 40, y: 62, width: 120.5, height: 12 };
const page = (items = [item], number = 1) => ({ number, width: 595, height: 842, items });
const raw = (message: unknown) => JSON.stringify(message);

describe("parseHostMessage", () => {
  it("accepts each well-formed message", () => {
    expect(parseHostMessage(raw({ type: "ready" }))).toEqual({ type: "ready" });
    expect(parseHostMessage(raw({ type: "progress", jobId: 1, page: 1, pageCount: 2 }))).toEqual({
      type: "progress",
      jobId: 1,
      page: 1,
      pageCount: 2,
    });
    expect(parseHostMessage(raw({ type: "password", jobId: 3, reason: "wrong" }))).toEqual({
      type: "password",
      jobId: 3,
      reason: "wrong",
    });
    expect(parseHostMessage(raw({ type: "done", jobId: 1, pages: [page()] }))).toEqual({
      type: "done",
      jobId: 1,
      pages: [page()],
    });
  });

  it("rejects malformed, unknown or oversized input", () => {
    expect(parseHostMessage("not json")).toBeNull();
    expect(parseHostMessage(raw({ type: "navigate", url: "https://example.com" }))).toBeNull();
    expect(parseHostMessage(raw({ type: "progress", jobId: 0, page: 1, pageCount: 1 }))).toBeNull();
    expect(parseHostMessage(raw({ type: "error", jobId: 1, error: "timeout" }))).toBeNull();
    expect(parseHostMessage(" ".repeat(MAX_PDF_HOST_MESSAGE_LENGTH + 1))).toBeNull();
  });

  it("enforces page, item and text limits", () => {
    const tooManyPages = Array.from({ length: MAX_STATEMENT_PAGES + 1 }, (_, index) =>
      page([item], Math.min(index + 1, MAX_STATEMENT_PAGES)),
    );
    const tooManyItems = Array.from({ length: MAX_PAGE_TEXT_ITEMS + 1 }, () => item);
    const longText = { ...item, text: "x".repeat(MAX_TEXT_ITEM_LENGTH + 1) };

    expect(parseHostMessage(raw({ type: "done", jobId: 1, pages: tooManyPages }))).toBeNull();
    expect(
      parseHostMessage(raw({ type: "done", jobId: 1, pages: [page(tooManyItems)] })),
    ).toBeNull();
    expect(parseHostMessage(raw({ type: "done", jobId: 1, pages: [page([longText])] }))).toBeNull();
    expect(parseHostMessage(raw({ type: "done", jobId: 1, pages: [] }))).toBeNull();
  });
});
