import type { PdfHostCommand } from "@/features/statements/pdf/pdf.types";
import {
  createPdfExtractionSession,
  splitIntoChunks,
} from "@/features/statements/pdf/pdf-extraction-session";

const limits = { maxPages: 50, maxItemsPerPage: 5000, maxItemLength: 1000 };
const page = {
  number: 1,
  width: 595,
  height: 842,
  items: [{ text: "A", x: 1, y: 2, width: 3, height: 4 }],
};
const raw = (message: unknown) => JSON.stringify(message);

function setup() {
  const sent: PdfHostCommand[] = [];
  const session = createPdfExtractionSession({ timeoutMs: 30_000, limits, chunkLength: 4 });
  session.attach({ postMessage: (message) => sent.push(JSON.parse(message)) });
  return { session, sent };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe("splitIntoChunks", () => {
  it("splits data into ordered chunks of at most the given length", () => {
    expect(splitIntoChunks("AAAABBBBCC", 4)).toEqual(["AAAA", "BBBB", "CC"]);
    expect(splitIntoChunks("", 4)).toEqual([""]);
  });
});

describe("createPdfExtractionSession", () => {
  it("sends large files as several chunks", () => {
    const { session, sent } = setup();
    session.handleMessage(raw({ type: "ready" }));
    void session.extract({ data: "AAAABBBBCC" });

    expect(sent).toEqual([
      { type: "extract", jobId: 1, password: undefined, limits, chunkCount: 3 },
      { type: "chunk", jobId: 1, index: 0, data: "AAAA" },
      { type: "chunk", jobId: 1, index: 1, data: "BBBB" },
      { type: "chunk", jobId: 1, index: 2, data: "CC" },
    ]);
  });

  it("waits for the page to be ready before sending work", async () => {
    const { session, sent } = setup();
    const result = session.extract({ data: "AAAA", password: "secret" });

    expect(sent).toEqual([]);
    session.handleMessage(raw({ type: "ready" }));
    expect(sent).toEqual([
      { type: "extract", jobId: 1, password: "secret", limits, chunkCount: 1 },
      { type: "chunk", jobId: 1, index: 0, data: "AAAA" },
    ]);

    session.handleMessage(raw({ type: "done", jobId: 1, pages: [page] }));
    await expect(result).resolves.toEqual({ status: "done", pages: [page] });
  });

  it("holds work until the WebView is connected", async () => {
    const session = createPdfExtractionSession({ timeoutMs: 30_000, limits, chunkLength: 4 });
    const sent: PdfHostCommand[] = [];
    session.handleMessage(raw({ type: "ready" }));
    const result = session.extract({ data: "AAAA" });

    session.attach({ postMessage: (message) => sent.push(JSON.parse(message)) });
    expect(sent).toEqual([
      { type: "extract", jobId: 1, password: undefined, limits, chunkCount: 1 },
      { type: "chunk", jobId: 1, index: 0, data: "AAAA" },
    ]);

    session.handleMessage(raw({ type: "error", jobId: 1, error: "noText" }));
    await expect(result).resolves.toEqual({ status: "error", error: "noText" });
  });

  it("waits for a new page to be ready after the last one closed", () => {
    const { session, sent } = setup();
    session.handleMessage(raw({ type: "ready" }));
    session.attach(null);
    void session.extract({ data: "AAAA" });
    session.attach({ postMessage: (message) => sent.push(JSON.parse(message)) });
    expect(sent).toEqual([]);
    session.handleMessage(raw({ type: "ready" }));
    expect(sent).toHaveLength(2);
  });

  it("reports progress and password requests for the active job", async () => {
    const { session } = setup();
    const onProgress = jest.fn();
    session.handleMessage(raw({ type: "ready" }));
    const result = session.extract({ data: "AAAA", onProgress });

    session.handleMessage(raw({ type: "progress", jobId: 1, page: 1, pageCount: 3 }));
    session.handleMessage(raw({ type: "password", jobId: 1, reason: "needed" }));

    expect(onProgress).toHaveBeenCalledWith(1, 3);
    await expect(result).resolves.toEqual({ status: "password", reason: "needed" });
  });

  it("ignores replies from older jobs and invalid messages", async () => {
    const { session, sent } = setup();
    session.handleMessage(raw({ type: "ready" }));
    const first = session.extract({ data: "AAAA" });
    const second = session.extract({ data: "BBBB" });

    await expect(first).resolves.toEqual({ status: "cancelled" });
    expect(sent).toContainEqual({ type: "cancel", jobId: 1 });

    session.handleMessage(raw({ type: "done", jobId: 1, pages: [page] }));
    session.handleMessage("garbage");
    session.handleMessage(raw({ type: "error", jobId: 2, error: "damaged" }));
    await expect(second).resolves.toEqual({ status: "error", error: "damaged" });
  });

  it("times out, cancels the job and ignores a late reply", async () => {
    const { session, sent } = setup();
    session.handleMessage(raw({ type: "ready" }));
    const result = session.extract({ data: "AAAA" });

    jest.advanceTimersByTime(30_000);

    await expect(result).resolves.toEqual({ status: "error", error: "timeout" });
    expect(sent).toContainEqual({ type: "cancel", jobId: 1 });
    expect(() =>
      session.handleMessage(raw({ type: "done", jobId: 1, pages: [page] })),
    ).not.toThrow();
  });

  it("cancels on request without messaging a page that never received the job", async () => {
    const { session, sent } = setup();
    const result = session.extract({ data: "AAAA" });

    session.cancel();

    await expect(result).resolves.toEqual({ status: "cancelled" });
    expect(sent).toEqual([]);
  });

  it("fails fast when the engine is unavailable or the page is lost", async () => {
    const { session } = setup();
    const pending = session.extract({ data: "AAAA" });
    session.handleMessage(raw({ type: "unavailable" }));

    await expect(pending).resolves.toEqual({ status: "error", error: "unavailable" });
    await expect(session.extract({ data: "AAAA" })).resolves.toEqual({
      status: "error",
      error: "unavailable",
    });

    session.handleMessage(raw({ type: "ready" }));
    const running = session.extract({ data: "AAAA" });
    session.handleHostLost();
    await expect(running).resolves.toEqual({ status: "error", error: "unavailable" });

    const afterRestart = session.extract({ data: "AAAA" });
    session.handleMessage(raw({ type: "ready" }));
    session.handleMessage(raw({ type: "done", jobId: 3, pages: [page] }));
    await expect(afterRestart).resolves.toEqual({ status: "done", pages: [page] });
  });
});
