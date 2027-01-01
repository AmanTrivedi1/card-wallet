import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import logo from "@/features/statements/assets/gmail-logo.json";

export function GmailLogo() {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="size-12 items-center justify-center rounded-lg bg-on-artwork"
    >
      <SvgXml xml={logo.xml} width={28} height={21} />
    </View>
  );
}
