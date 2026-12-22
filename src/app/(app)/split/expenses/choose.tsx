import { useLocalSearchParams } from "expo-router";
import { LedgerPicker } from "@/features/split/expenses/components/ledger-picker";
import { purchaseSource } from "@/features/split/purchases/purchases.schemas";

export default function ChooseLedgerScreen() {
  const { purchase } = useLocalSearchParams();
  return <LedgerPicker purchase={purchaseSource.safeParse(purchase).data} />;
}
