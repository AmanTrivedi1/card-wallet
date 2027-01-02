import { Linking } from "react-native";

const PRIVACY_POLICY_URL = "https://amantrivedi1.github.io/card-wallet/privacy.html";

export function openPrivacyPolicy() {
  void Linking.openURL(PRIVACY_POLICY_URL).catch(() => undefined);
}
