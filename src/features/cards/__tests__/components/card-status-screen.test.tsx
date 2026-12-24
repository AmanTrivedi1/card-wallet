import { StatusScreen } from "@/components/ui/status-screen";
import { CardStatusScreen } from "@/features/cards/components/card-status-screen";

const onRetry = jest.fn();
const skeleton = <></>;

it("shows the skeleton only while the card is loading", () => {
  expect(CardStatusScreen({ isLoading: true, isError: false, onRetry, skeleton })).toBe(skeleton);
});

it("offers a retry when loading failed, but not when the card is missing", () => {
  const failed = CardStatusScreen({ isLoading: false, isError: true, onRetry, skeleton });
  const missing = CardStatusScreen({ isLoading: false, isError: false, onRetry, skeleton });
  expect(failed.type).toBe(StatusScreen);
  expect(failed.props).toMatchObject({ onRetry });
  expect(missing.type).toBe(StatusScreen);
  expect(missing.props).not.toHaveProperty("onRetry");
});
