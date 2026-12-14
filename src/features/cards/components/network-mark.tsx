import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import logos from "@/features/cards/assets/network-logos.json";
import type { CardNetwork } from "@/features/cards/cards.types";

const NETWORK_LABELS: Record<Exclude<CardNetwork, "other">, string> = {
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
  width?: number;
};

export function NetworkMark({ network, width = 42 }: NetworkMarkProps) {
  if (network === "other" || !logos[network]) return null;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={NETWORK_LABELS[network]}>
      <SvgXml xml={logos[network]} width={width} height={(width * 2) / 3} />
    </View>
  );
}
