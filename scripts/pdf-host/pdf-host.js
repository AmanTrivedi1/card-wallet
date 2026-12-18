/* global atob, document, URL, Worker, window */
/**
 * Runs inside the hidden WebView. Loads pdf.js from inlined code, then turns
 * PDF bytes sent by the app into positioned text. It has no network access
 * (see the page's Content-Security-Policy) and never runs scripts from PDFs.
 * Built into src/features/statements/pdf/pdf-host.generated.ts.
 */
(() => {
  "use strict";

  const post = (message) => window.ReactNativeWebView.postMessage(JSON.stringify(message));
  const toScriptUrl = (code) => URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
  const round = (value) => Math.round(value * 100) / 100;

  const MAX_CHUNKS = 1000;

  let pdfjs = null;
  let incoming = null;
  let activeJobId = null;
  let activeTask = null;
  // Documents close one after another; opening a new one mid-close can stall pdf.js.
  let teardown = Promise.resolve();

  const engine = import(toScriptUrl(window.PDF_LIB_CODE)).then((lib) => {
    lib.GlobalWorkerOptions.workerPort = new Worker(toScriptUrl(window.PDF_WORKER_CODE), {
      type: "module",
    });
    pdfjs = lib;
  });

  const decodeBase64 = (data) => {
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  };

  const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

  const isExtractCommand = (command) =>
    isPositiveInteger(command.jobId) &&
    isPositiveInteger(command.chunkCount) &&
    command.chunkCount <= MAX_CHUNKS &&
    (command.password === undefined || typeof command.password === "string") &&
    command.limits !== null &&
    typeof command.limits === "object" &&
    isPositiveInteger(command.limits.maxPages) &&
    isPositiveInteger(command.limits.maxItemsPerPage) &&
    isPositiveInteger(command.limits.maxItemLength);

  class LimitError extends Error {}

  const readPage = async (document, number, limits) => {
    const page = await document.getPage(number);
    const { width, height } = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const items = [];

    for (const item of content.items) {
      if (typeof item.str !== "string" || !item.str.trim()) {
        continue;
      }
      if (items.length >= limits.maxItemsPerPage || item.str.length > limits.maxItemLength) {
        throw new LimitError();
      }
      items.push({
        text: item.str,
        x: round(item.transform[4]),
        y: round(height - item.transform[5]),
        width: round(item.width),
        height: round(item.height),
      });
    }

    page.cleanup();
    return { number, width: round(width), height: round(height), items };
  };

  const toErrorMessage = (jobId, error) => {
    if (error instanceof LimitError) {
      return { type: "error", jobId, error: "tooComplex" };
    }
    if (error && error.name === "PasswordException") {
      const isWrong = error.code === pdfjs.PasswordResponses.INCORRECT_PASSWORD;
      return { type: "password", jobId, reason: isWrong ? "wrong" : "needed" };
    }
    if (error && error.name === "InvalidPDFException") {
      return { type: "error", jobId, error: "damaged" };
    }
    return { type: "error", jobId, error: "failed" };
  };

  const closeTask = (task) => {
    teardown = teardown.then(() => task.destroy()).catch(() => undefined);
  };

  const extract = async ({ jobId, data, password, limits }) => {
    activeJobId = jobId;
    const isActive = () => activeJobId === jobId;
    await teardown;
    if (!isActive()) {
      return;
    }

    const task = pdfjs.getDocument({
      data: decodeBase64(data),
      password,
      disableFontFace: true,
      enableXfa: false,
      isOffscreenCanvasSupported: false,
      stopAtErrors: false,
      useSystemFonts: false,
      useWorkerFetch: false,
    });
    activeTask = task;

    try {
      const document = await task.promise;

      if (document.numPages > limits.maxPages) {
        post({ type: "error", jobId, error: "tooManyPages" });
        return;
      }

      const pages = [];
      for (let number = 1; number <= document.numPages && isActive(); number++) {
        post({ type: "progress", jobId, page: number, pageCount: document.numPages });
        pages.push(await readPage(document, number, limits));
      }

      if (!isActive()) {
        return;
      }

      const hasText = pages.some((page) => page.items.length > 0);
      post(hasText ? { type: "done", jobId, pages } : { type: "error", jobId, error: "noText" });
    } catch (error) {
      if (isActive()) {
        post(toErrorMessage(jobId, error));
      }
    } finally {
      if (isActive()) {
        activeJobId = null;
        activeTask = null;
      }
      closeTask(task);
    }
  };

  const cancel = (jobId) => {
    if (jobId !== activeJobId) {
      return;
    }
    const task = activeTask;
    activeJobId = null;
    activeTask = null;
    if (task) {
      closeTask(task);
    }
  };

  const receiveChunk = ({ jobId, index, data }) => {
    const isExpected =
      incoming &&
      incoming.jobId === jobId &&
      Number.isInteger(index) &&
      index >= 0 &&
      index < incoming.chunkCount &&
      incoming.chunks[index] === undefined &&
      typeof data === "string";
    if (!isExpected) {
      return;
    }

    incoming.chunks[index] = data;
    incoming.received += 1;
    if (incoming.received < incoming.chunkCount) {
      return;
    }

    const { password, limits, chunks } = incoming;
    incoming = null;
    void extract({ jobId, data: chunks.join(""), password, limits });
  };

  const handleCommand = (event) => {
    let command;
    try {
      command = JSON.parse(event.data);
    } catch {
      return;
    }
    if (!command || typeof command !== "object") {
      return;
    }

    if (command.type === "extract" && isExtractCommand(command)) {
      cancel(activeJobId);
      incoming = { ...command, chunks: new Array(command.chunkCount), received: 0 };
    } else if (command.type === "chunk") {
      receiveChunk(command);
    } else if (command.type === "cancel" && isPositiveInteger(command.jobId)) {
      if (incoming && incoming.jobId === command.jobId) {
        incoming = null;
      }
      cancel(command.jobId);
    }
  };

  engine.then(
    () => {
      document.addEventListener("message", handleCommand);
      window.addEventListener("message", handleCommand);
      post({ type: "ready" });
    },
    () => post({ type: "unavailable" }),
  );
})();
