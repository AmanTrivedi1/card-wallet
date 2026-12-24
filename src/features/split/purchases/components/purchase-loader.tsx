import type { ReactElement, ReactNode } from "react";
import { PurchasesLoader } from "./purchases-loader";
import { StatusScreen } from "@/components/ui/status-screen";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export type PurchaseLoaderProps = {
  source: unknown;
  skeleton: ReactElement;
  children: (purchase: CardPurchase) => ReactNode;
};

export function PurchaseLoader({ source, skeleton, children }: PurchaseLoaderProps) {
  return (
    <PurchasesLoader skeleton={skeleton}>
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
