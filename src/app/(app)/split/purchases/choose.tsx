import { PurchaseCards } from "@/features/split/purchases/components/purchase-cards";
import { PurchasesLoader } from "@/features/split/purchases/components/purchases-loader";
import { PurchaseCardsSkeleton } from "@/features/split/purchases/components/purchase-cards-skeleton";

export default function PurchaseCardsScreen() {
  return (
    <PurchasesLoader skeleton={<PurchaseCardsSkeleton />}>
      {(purchases) => <PurchaseCards purchases={purchases} />}
    </PurchasesLoader>
  );
}
