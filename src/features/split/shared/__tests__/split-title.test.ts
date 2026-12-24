import { splitTitle } from "@/features/split/shared/split-title";

it("colours the last word of a name and leaves a single word alone, always on one line", () => {
  expect(splitTitle("Goa Trip")).toEqual({ title: "Goa ", accent: "Trip", isOneLine: true });
  expect(splitTitle("Our Goa Trip")).toEqual({
    title: "Our Goa ",
    accent: "Trip",
    isOneLine: true,
  });
  expect(splitTitle("Home")).toEqual({ title: "Home", isOneLine: true });
});
