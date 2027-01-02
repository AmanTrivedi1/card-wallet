import { Linking } from "react-native";

export const SUPPORT_EMAIL = "amantrivedi598@gmail.com";

export async function writeToSupport(subject: string, body: string) {
  const text = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    await Linking.openURL(`mailto:${SUPPORT_EMAIL}?${text}`);
    return true;
  } catch {
    return false;
  }
}
