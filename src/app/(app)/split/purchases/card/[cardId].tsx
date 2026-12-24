import { useLocalSearchParams } from "expo-router";
import { PurchaseList } from "@/features/split/purchases/components/purchase-list";
import { PurchasesLoader } from "@/features/split/purchases/components/purchases-loader";
import { PurchaseListSkeleton } from "@/features/split/purchases/components/purchase-list-skeleton";

export default function PurchaseListScreen() {
  const { cardId } = useLocalSearchParams();
  return (
    <PurchasesLoader skeleton={<PurchaseListSkeleton />}>
      {(purchases) => <PurchaseList cardId={cardId} purchases={purchases} />}
    </PurchasesLoader>
  );
}
