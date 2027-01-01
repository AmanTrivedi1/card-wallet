import { router } from "expo-router";
import { AppState } from "react-native";
import { useSharedPurchases } from "./use-card-purchases";
import { useVault } from "@/features/vault/hooks/use-vault";
import { toAmountInput } from "@/features/split/shared/money";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { PURCHASE_MESSAGES } from "@/features/split/purchases/purchases.messages";
import { hasSharedReceipt } from "@/features/split/purchases/services/receipt.service";
import {
  parseReceipt,
  receiptSource,
  type Receipt,
} from "@/features/split/purchases/utils/receipt";
import {
  currentReceipt,
  forgetShownReceipt,
  keepReceiptDraft,
  observeReceipt,
  receiveReceipt,
} from "@/features/split/purchases/utils/shared-receipt";

/** Checks for itself because the preview APK loses the link that announces a share. */
export function useOpenSharedReceipt() {
  const isUnlocked = useSplitUser() !== null;

  useEffect(() => {
    if (!isUnlocked) return;
    const openNew = () => {
      if (!hasSharedReceipt()) return;
      receiveReceipt();
      router.navigate("/split/receipt");
    };
    if (currentReceipt()) router.navigate("/split/receipt");
    openNew();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") openNew();
    });
    return () => {
      subscription.remove();
      forgetShownReceipt();
    };
  }, [isUnlocked]);
}

export function useSharedReceipt() {
  const { getVaultKey } = useVault();
  const shared = useSharedPurchases();
  const reading = useSyncExternalStore(observeReceipt, currentReceipt, () => null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [chosenAmount, setChosenAmount] = useState<number | null>(null);
  const [typedAmount, setTypedAmount] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (reading ?? Promise.resolve([])).then((lines) => {
      if (!active) return;
      setReceipt(parseReceipt(lines, new Date()));
      setChosenAmount(null);
      setTypedAmount(null);
    });
    return () => {
      active = false;
    };
  }, [reading]);

  const source = receipt && receiptSource(getVaultKey(), receipt);
  const amounts = receipt?.amountsPaise ?? [];
  const amountPaise = amounts.length === 1 ? (amounts[0] ?? null) : chosenAmount;
  const amountInput = typedAmount ?? (amountPaise ? toAmountInput(amountPaise, "INR") : "");
  const name = receipt?.name ?? PURCHASE_MESSAGES.receiptName;

  useEffect(() => {
    if (!receipt || !source) return;
    keepReceiptDraft({
      source,
      values: {
        title: name,
        amount: amountInput,
        currency: "INR",
        date: receipt.date,
        note: "",
      },
      category: "other",
      isChecked: true,
    });
  }, [receipt, source, name, amountInput]);

  return {
    receipt,
    source,
    name,
    amounts,
    amountPaise,
    typedAmount,
    chooseAmount: (amount: number) => {
      setChosenAmount(amount);
      setTypedAmount(null);
    },
    typeAmount: (amount: string) => {
      setTypedAmount(amount);
      setChosenAmount(null);
    },
    isLoading: !receipt || shared.isPending,
    alreadyShared: shared.data?.find((item) => item.source === source),
  };
}
