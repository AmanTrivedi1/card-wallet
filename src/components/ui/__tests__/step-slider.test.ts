import { nearestStep } from "@/components/ui/step-slider";

const track = { x: 12, width: 400 };

it.each([
  [12, 0],
  [61, 0],
  [63, 1],
  [212, 2],
  [412, 4],
])("moves a touch at %p to step %p", (touchX, step) => {
  expect(nearestStep(touchX, track, 5)).toBe(step);
});

it("stays on the first or last step when the finger leaves the track", () => {
  expect(nearestStep(-80, track, 5)).toBe(0);
  expect(nearestStep(900, track, 5)).toBe(4);
});
