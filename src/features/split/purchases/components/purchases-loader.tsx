import type { ReactElement, ReactNode } from "react";
import { StatusScreen } from "@/components/ui/status-screen";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { useCardPurchases } from "@/features/split/purchases/hooks/use-card-purchases";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export type PurchasesLoaderProps = {
  skeleton: ReactElement;
  children: (purchases: CardPurchase[]) => ReactNode;
};

export function PurchasesLoader({ skeleton, children }: PurchasesLoaderProps) {
  const { purchases, isLoading, hasFailed, retry } = useCardPurchases();
  if (isLoading) return skeleton;
  if (hasFailed)
    return (
      <StatusScreen
        message={messages.failed}
        action={{ label: messages.manual, href: "/split/expenses/choose" }}
        onRetry={retry}
      />
    );
  return children(purchases);
}
