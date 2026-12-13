import { Text } from "react-native";
import type { CardNetwork } from "@/features/cards/cards.types";

const NETWORK_LABELS: Partial<Record<CardNetwork, string>> = {
  visa: "VISA",
  mastercard: "Mastercard",
  rupay: "RuPay",
  amex: "AMEX",
  diners: "Diners",
  discover: "Discover",
  jcb: "JCB",
  maestro: "Maestro",
  unionpay: "UnionPay",
};

export type NetworkMarkProps = {
  network: CardNetwork;
};

export function NetworkMark({ network }: NetworkMarkProps) {
  const label = NETWORK_LABELS[network];

  return label ? (
    <Text className="font-body-semibold text-caption text-muted-foreground">{label}</Text>
  ) : null;
}
