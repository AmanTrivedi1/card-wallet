import { getFormScrollTarget } from "@/utils/form-scroll";

describe("form scrolling above a fixed footer", () => {
  const field = { top: 480, height: 52, offset: 200, viewport: 400 };
  it("keeps a visible field in place", () => {
    expect(getFormScrollTarget(field)).toBeNull();
  });
  it("reveals the field and label when the keyboard shrinks the viewport", () => {
    expect(getFormScrollTarget({ ...field, viewport: 300 })).toBe(448);
  });
  it("moves back up to a field focused by validation", () => {
    expect(getFormScrollTarget({ ...field, offset: 600 })).toBe(448);
    expect(getFormScrollTarget({ ...field, top: 12 })).toBe(0);
  });
  it("prioritizes the input over its label on short screens", () => {
    expect(getFormScrollTarget({ ...field, viewport: 70 })).toBe(478);
  });
});
