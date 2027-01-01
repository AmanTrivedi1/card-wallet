import { CARD_DESIGNS } from "@/features/cards/card-designs.constants";
import {
  findCardDesign,
  getBankDesigns,
  searchDesigns,
  suggestDesigns,
} from "@/features/cards/utils/card-design";

const axis = getBankDesigns("Axis Bank");
const names = (designs: readonly { name: string }[]) => designs.map(({ name }) => name);

it("finds a bank's cards by one word of its name", () => {
  expect(axis.length).toBeGreaterThan(0);
  expect(getBankDesigns("axis")).toBe(axis);
  expect(getBankDesigns("Taxis Bank")).toEqual([]);
  expect(getBankDesigns("")).toEqual([]);
});

it("finds IndusInd when its capital I is typed as the L it looks like", () => {
  const indusind = getBankDesigns("IndusInd Bank");
  expect(indusind.length).toBeGreaterThan(0);
  expect(getBankDesigns("Induslnd Bank")).toBe(indusind);
  expect(getBankDesigns("INDUSLND")).toBe(indusind);
});

it("still finds every bank by its own name", () => {
  for (const { bank, designs } of CARD_DESIGNS) expect(getBankDesigns(bank)).toBe(designs);
});

it("gives every card its own ID, in the form the database accepts", () => {
  const ids = CARD_DESIGNS.flatMap(({ designs }) => designs.map(({ id }) => id));
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+\/[a-z0-9-]+$/);
});

it("falls back to the plain card for a missing or unknown picture", () => {
  expect(findCardDesign("axis/rewards")?.name).toBe("Rewards");
  expect(findCardDesign("axis/removed")).toBeUndefined();
  expect(findCardDesign(null)).toBeUndefined();
});

it("searches names without caring about case or outer spaces", () => {
  expect(names(searchDesigns(axis, " my z"))).toEqual(["My Zone", "My Zone Easy"]);
  expect(searchDesigns(axis, "")).toHaveLength(axis.length);
  expect(searchDesigns(axis, "zzz")).toEqual([]);
});

it("suggests the card named in the bank lookup first", () => {
  expect(names(suggestDesigns(axis, "Amex Rewards", undefined, 3))[0]).toBe("Rewards");
  expect(suggestDesigns(axis, "", undefined, 3)).toEqual(axis.slice(0, 3));
});

it("always shows the chosen card, without moving it when it is already visible", () => {
  const magnus = findCardDesign("axis/magnus")!;
  expect(names(suggestDesigns(axis, "", magnus, 3))).toEqual(["Magnus", "ACE", "Airtel"]);
  expect(suggestDesigns(axis, "", axis[2], 3)).toEqual(axis.slice(0, 3));
});
