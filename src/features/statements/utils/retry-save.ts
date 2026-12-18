type RetryOptions = {
  delaysMs: readonly number[];
  isRetryable: (error: unknown) => boolean;
  wait: (ms: number) => Promise<void>;
  isCancelled: () => boolean;
};

export class SaveCancelledError extends Error {
  constructor() {
    super("The save was cancelled.");
    this.name = "SaveCancelledError";
  }
}

export async function retrySave<T>(
  task: () => Promise<T>,
  { delaysMs, isRetryable, wait, isCancelled }: RetryOptions,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    if (isCancelled()) {
      throw new SaveCancelledError();
    }
    try {
      return await task();
    } catch (error) {
      const delay = delaysMs[attempt];
      if (delay === undefined || !isRetryable(error) || isCancelled()) {
        throw error;
      }
      await wait(delay);
    }
  }
}
