import { useLocalSearchParams } from "expo-router";
import { PurchaseLoader } from "@/features/split/purchases/components/purchase-loader";
import { PurchaseShared } from "@/features/split/purchases/components/purchase-shared";
import { PurchaseDetails } from "@/features/split/purchases/components/purchase-details";

export default function PurchaseScreen() {
  const { source } = useLocalSearchParams();
  return (
    <PurchaseLoader source={source}>
      {(purchase) =>
        purchase.shared ? (
          <PurchaseShared shared={purchase.shared} />
        ) : (
          <PurchaseDetails purchase={purchase} />
        )
      }
    </PurchaseLoader>
  );
}
