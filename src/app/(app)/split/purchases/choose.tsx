import { PurchaseCards } from "@/features/split/purchases/components/purchase-cards";
import { PurchasesLoader } from "@/features/split/purchases/components/purchases-loader";

export default function PurchaseCardsScreen() {
  return (
    <PurchasesLoader>{(purchases) => <PurchaseCards purchases={purchases} />}</PurchasesLoader>
  );
}
