import { useLocalSearchParams } from "expo-router";
import { PurchaseList } from "@/features/split/purchases/components/purchase-list";
import { PurchasesLoader } from "@/features/split/purchases/components/purchases-loader";

export default function PurchaseListScreen() {
  const { cardId } = useLocalSearchParams();
  return (
    <PurchasesLoader>
      {(purchases) => <PurchaseList cardId={cardId} purchases={purchases} />}
    </PurchasesLoader>
  );
}
