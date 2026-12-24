import { getSizeVariables } from "@/theme/sizes";
import { SIZE_STEPS } from "@/theme/theme.types";

it("keeps the sizes in global.css until the person changes them", () => {
  expect(getSizeVariables()).toEqual({
    "--text-scale": 1,
    "--button-growth": 0,
    "--radius-scale": 1,
  });
});

it("makes every step larger than the one before", () => {
  const steps = SIZE_STEPS.map((step) =>
    getSizeVariables({ text: step, buttons: step, corners: step }),
  );
  steps.slice(1).forEach((step, index) => {
    const before = steps[index]!;
    expect(step["--text-scale"]).toBeGreaterThan(before["--text-scale"]);
    expect(step["--button-growth"]).toBeGreaterThan(before["--button-growth"]);
    expect(step["--radius-scale"]).toBeGreaterThan(before["--radius-scale"]);
  });
});
