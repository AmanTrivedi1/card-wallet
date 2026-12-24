import { ScreenArea } from "@/components/ui/screen-area";

jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 52, bottom: 24, left: 0, right: 0 }),
}));

it("keeps clear of the system bars from its first render", () => {
  expect(ScreenArea({ children: null }).props.style).toEqual({
    paddingTop: 52,
    paddingBottom: 24,
  });
});
