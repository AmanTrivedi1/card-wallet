import type { CardDesign } from "@/features/cards/cards.types";
import { CARD_DESIGNS } from "@/features/cards/card-designs.constants";

/** A capital I looks like a small L, so people type IndusInd as "Induslnd". */
const foldLookalikes = (text: string) => text.toLowerCase().replaceAll("l", "i");

export function getBankDesigns(issuerName: string): readonly CardDesign[] {
  const words = foldLookalikes(issuerName).split(/\s+/);
  return CARD_DESIGNS.find(({ bank }) => words.includes(foldLookalikes(bank)))?.designs ?? [];
}

export function findBankDesign(issuerName: string, id: string | null): CardDesign | undefined {
  return getBankDesigns(issuerName).find((design) => design.id === id);
}

export function findCardDesign(id: string | null): CardDesign | undefined {
  return CARD_DESIGNS.flatMap(({ designs }) => designs).find((design) => design.id === id);
}

export function searchDesigns(designs: readonly CardDesign[], search: string) {
  const text = search.trim().toLowerCase();
  return designs.filter(({ name }) => name.toLowerCase().includes(text));
}

export function suggestDesigns(
  designs: readonly CardDesign[],
  lookupName: string,
  selected: CardDesign | undefined,
  count: number,
): CardDesign[] {
  const text = lookupName.toLowerCase();
  const isNamed = ({ name }: CardDesign) => text.includes(name.toLowerCase());
  const suggestions = [
    ...designs.filter(isNamed),
    ...designs.filter((design) => !isNamed(design)),
  ].slice(0, count);
  if (!selected || suggestions.includes(selected)) return suggestions;
  return [selected, ...suggestions.slice(0, count - 1)];
}
