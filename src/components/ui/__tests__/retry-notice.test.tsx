import { useIsOffline } from "@/lib/connection";
import { OfflineState } from "@/components/ui/offline-state";
import { RetryNotice, type RetryNoticeProps } from "@/components/ui/retry-notice";

jest.mock("@/lib/connection", () => ({ useIsOffline: jest.fn() }));
jest.mock("@/components/ui/button", () => ({ Button: "Button" }));
jest.mock("@/components/ui/offline-state", () => ({ OfflineState: "OfflineState" }));

function render(isOffline: boolean, props: Partial<RetryNoticeProps> = {}) {
  jest.mocked(useIsOffline).mockReturnValue(isOffline);
  return RetryNotice({ message: "Couldn’t load.", onRetry: jest.fn(), ...props });
}
const messageOf = (element: ReturnType<typeof render>) => element.props.children[0].props.message;

it("fills the screen only when offline with nothing else to show", () => {
  expect(render(true, { isFirstLoad: true }).type).toBe(OfflineState);
  expect(render(true).type).not.toBe(OfflineState);
  expect(render(false, { isFirstLoad: true }).type).not.toBe(OfflineState);
});

it("names the internet only when it is the reason", () => {
  expect(messageOf(render(true))).toBe("No internet. Couldn’t load.");
  expect(messageOf(render(false))).toBe("Couldn’t load.");
});
