import { useState } from "react";
import { useNavigation } from "expo-router";
import { useRowsAfterSlide } from "@/lib/use-rows-after-slide";

let cleanUp: () => void;
jest.mock("expo-router", () => ({ useNavigation: jest.fn() }));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: jest.fn(),
  useEffect: (effect: () => () => void) => {
    cleanUp = effect();
  },
}));

const rows = Array.from({ length: 50 }, (_, index) => index);
const setHasSettled = jest.fn();
const unsubscribe = jest.fn();
let endSlide: () => void;

const useRowsWhen = (hasSettled: boolean) => {
  jest.mocked(useState).mockReturnValue([hasSettled, setHasSettled]);
  return useRowsAfterSlide(rows);
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.mocked(useNavigation).mockReturnValue({
    addListener: (_: string, listener: () => void) => {
      endSlide = listener;
      return unsubscribe;
    },
  });
});
afterEach(() => jest.useRealTimers());

it("shows the first rows during the slide and all of them after it", () => {
  expect(useRowsWhen(false)).toEqual(rows.slice(0, 10));
  endSlide();
  expect(setHasSettled).toHaveBeenCalledWith(true);
  expect(useRowsWhen(true)).toBe(rows);
});

it("still shows every row when the slide had already ended", () => {
  useRowsWhen(false);
  expect(setHasSettled).not.toHaveBeenCalled();
  jest.advanceTimersByTime(600);
  expect(setHasSettled).toHaveBeenCalledWith(true);
});

it("stops waiting when the screen closes", () => {
  useRowsWhen(false);
  cleanUp();
  jest.advanceTimersByTime(600);
  expect(unsubscribe).toHaveBeenCalledTimes(1);
  expect(setHasSettled).not.toHaveBeenCalled();
});
