import { useLocalSearchParams } from "expo-router";
import { purchaseSource } from "@/features/split/purchases/purchases.schemas";
import { LedgerPicker } from "@/features/split/expenses/components/ledger-picker";

export default function ChooseLedgerScreen() {
  const { purchase } = useLocalSearchParams();
  return <LedgerPicker purchase={purchaseSource.safeParse(purchase).data} />;
}
