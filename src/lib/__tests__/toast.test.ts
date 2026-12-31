import { toast, useToastManager } from "@/lib/toast";
import { TOAST_DELAY_MS, TOAST_TIMEOUT_MS } from "@/theme/motion";

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useSyncExternalStore: (_: unknown, read: () => unknown) => read(),
}));

const SHOWN_MS = TOAST_DELAY_MS + TOAST_TIMEOUT_MS;
const useTitles = () => useToastManager().toasts.map(({ title }) => title);
beforeEach(() => {
  jest.useFakeTimers();
  toast.close();
});

it("closes itself once its time is up", () => {
  toast.add({ title: "Card updated" });
  jest.advanceTimersByTime(SHOWN_MS - 1);
  expect(useTitles()).toEqual(["Card updated"]);
  jest.advanceTimersByTime(1);
  expect(useTitles()).toEqual([]);
});

it("gives a newer toast its full time", () => {
  toast.add({ title: "Card updated" });
  jest.advanceTimersByTime(SHOWN_MS - 1);
  toast.add({ title: "Card removed" });
  jest.advanceTimersByTime(SHOWN_MS - 1);
  expect(useTitles()).toEqual(["Card removed"]);
});
