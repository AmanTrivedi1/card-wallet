import "../../global.css";
import { useEffect } from "react";
import { useFonts } from "expo-font";
import { Text, View } from "react-native";
import { FONT_FAMILY } from "@/theme/typography";
import * as SplashScreen from "expo-splash-screen";
import { AppProviders } from "@/providers/app-providers";
import { RootNavigator } from "@/navigation/root-navigator";
import { configureNotifications } from "@/lib/notifications";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { CARD_REMINDER_MESSAGES } from "@/features/bills/bills.messages";
import { Fraunces_400Regular } from "@expo-google-fonts/fraunces/400Regular";
import { Fraunces_400Regular_Italic } from "@expo-google-fonts/fraunces/400Regular_Italic";

export { ErrorScreen as ErrorBoundary } from "@/components/ui/error-screen";

void SplashScreen.preventAutoHideAsync();
configureNotifications(CARD_REMINDER_MESSAGES.title);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [FONT_FAMILY.bodyRegular]: Inter_400Regular,
    [FONT_FAMILY.bodyMedium]: Inter_500Medium,
    [FONT_FAMILY.bodySemibold]: Inter_600SemiBold,
    [FONT_FAMILY.display]: Fraunces_400Regular,
    [FONT_FAMILY.displayItalic]: Fraunces_400Regular_Italic,
  });

  useEffect(() => {
    if (fontError) {
      SplashScreen.hide();
    }
  }, [fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  if (fontError) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="px-screen text-center text-foreground">
          The app fonts could not be loaded. Restart the app to try again.
        </Text>
      </View>
    );
  }

  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
