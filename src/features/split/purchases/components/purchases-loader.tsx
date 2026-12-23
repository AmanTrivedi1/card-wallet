import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { useCardPurchases } from "@/features/split/purchases/hooks/use-card-purchases";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export type PurchasesLoaderProps = { children: (purchases: CardPurchase[]) => ReactNode };

export function PurchasesLoader({ children }: PurchasesLoaderProps) {
  const { purchases, isLoading, hasFailed, retry } = useCardPurchases();
  if (isLoading) return <StatusScreen loading message={messages.loading} />;
  if (hasFailed)
    return (
      <StatusScreen
        message={messages.failed}
        action={{ label: messages.manual, href: "/split/expenses/choose" }}
      >
        <Button title={messages.retry} onPress={retry} />
      </StatusScreen>
    );
  return children(purchases);
}
