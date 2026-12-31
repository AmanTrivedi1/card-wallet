import { useState } from "react";
import type { BinInfo } from "@/features/cards/cards.types";
import { findBankDesign, getBankDesigns, suggestDesigns } from "@/features/cards/utils/card-design";

const SUGGESTION_COUNT = 3;

export function useCardDesign(
  issuerName: string,
  designId: string | null,
  binInfo: BinInfo | null,
) {
  const [isListOpen, setIsListOpen] = useState(false);
  const designs = getBankDesigns(issuerName);
  const selected = findBankDesign(issuerName, designId);

  return {
    designs,
    selected,
    suggestions: suggestDesigns(designs, binInfo?.cardLevel ?? "", selected, SUGGESTION_COUNT),
    isListOpen,
    openList: () => setIsListOpen(true),
    closeList: () => setIsListOpen(false),
  };
}
