import { retrySave, SaveCancelledError } from "@/features/statements/utils/retry-save";

const networkError = new TypeError("Network request failed");
const permissionError = { code: "42501" };
const isRetryable = (error: unknown) => error === networkError;

function setup(isCancelled = () => false) {
  const waits: number[] = [];
  const options = {
    delaysMs: [2_000, 10_000, 30_000],
    isRetryable,
    wait: async (ms: number) => {
      waits.push(ms);
    },
    isCancelled,
  };
  return { waits, options };
}

describe("retrySave", () => {
  it("retries network failures after each delay and returns the first success", async () => {
    const { waits, options } = setup();
    const task = jest
      .fn()
      .mockRejectedValueOnce(networkError)
      .mockRejectedValueOnce(networkError)
      .mockResolvedValue("saved");

    await expect(retrySave(task, options)).resolves.toBe("saved");
    expect(waits).toEqual([2_000, 10_000]);
  });

  it("gives up after the last delay", async () => {
    const { waits, options } = setup();
    const task = jest.fn().mockRejectedValue(networkError);

    await expect(retrySave(task, options)).rejects.toBe(networkError);
    expect(task).toHaveBeenCalledTimes(4);
    expect(waits).toEqual([2_000, 10_000, 30_000]);
  });

  it("never retries permission or database errors", async () => {
    const { waits, options } = setup();
    const task = jest.fn().mockRejectedValue(permissionError);

    await expect(retrySave(task, options)).rejects.toBe(permissionError);
    expect(task).toHaveBeenCalledTimes(1);
    expect(waits).toEqual([]);
  });

  it("stops when the screen closes", async () => {
    let isClosed = false;
    const { options } = setup(() => isClosed);
    const task = jest.fn().mockImplementation(async () => {
      isClosed = true;
      throw networkError;
    });

    await expect(retrySave(task, options)).rejects.toBe(networkError);
    await expect(retrySave(task, options)).rejects.toBeInstanceOf(SaveCancelledError);
    expect(task).toHaveBeenCalledTimes(1);
  });
});
