import { Stack } from "expo-router";

export const unstable_settings = {
  anchor: "intro",
};

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
