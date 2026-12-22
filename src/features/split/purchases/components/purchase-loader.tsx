import type { ReactNode } from "react";
import { StatusScreen } from "@/components/ui/status-screen";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { PurchasesLoader } from "./purchases-loader";

export type PurchaseLoaderProps = {
  source: unknown;
  children: (purchase: CardPurchase) => ReactNode;
};

export function PurchaseLoader({ source, children }: PurchaseLoaderProps) {
  return (
    <PurchasesLoader>
      {(purchases) => {
        const purchase = purchases.find((item) => item.source === source);
        if (purchase) return children(purchase);
        return (
          <StatusScreen
            message={messages.missing}
            action={{ label: messages.manual, href: "/split/expenses/choose" }}
          />
        );
      }}
    </PurchasesLoader>
  );
}
