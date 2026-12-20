const REQUEST_TIMEOUT_MS = 20_000;

export async function request<T>(
  signal: AbortSignal,
  run: (signal: AbortSignal) => PromiseLike<T>,
) {
  if (signal.aborted) throw new Error("Cancelled");
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, REQUEST_TIMEOUT_MS);
  signal.addEventListener("abort", abort);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener("abort", abort);
  }
}
