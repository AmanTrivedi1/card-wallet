import { useState } from "react";
import { StepTransition } from "@/components/ui/step-transition";

jest.mock("react", () => ({ ...jest.requireActual("react"), useState: jest.fn() }));
jest.mock("react-native-reanimated", () => {
  const animation = { duration: () => animation };
  return { FadeOut: animation, SlideInLeft: animation, SlideInRight: animation };
});

const setShown = jest.fn();
const isBackAfter = (from: number, to: number) => {
  jest.mocked(useState).mockReturnValue([{ step: from, isBack: false }, setShown]);
  StepTransition({ step: to });
  return setShown.mock.lastCall?.[0];
};
beforeEach(() => jest.clearAllMocks());

it("slides forward to a later step and back to an earlier one", () => {
  expect(isBackAfter(0, 1)).toEqual({ step: 1, isBack: false });
  expect(isBackAfter(1, 2)).toEqual({ step: 2, isBack: false });
  expect(isBackAfter(2, 1)).toEqual({ step: 1, isBack: true });
});

it("does nothing while the step stays the same", () => {
  isBackAfter(1, 1);
  expect(setShown).not.toHaveBeenCalled();
});
