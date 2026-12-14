import "../../global.css";

import { Fraunces_400Regular } from "@expo-google-fonts/fraunces/400Regular";
import { Fraunces_400Regular_Italic } from "@expo-google-fonts/fraunces/400Regular_Italic";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { Text, View } from "react-native";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { configureNotifications } from "@/lib/notifications";
import { AppProviders } from "@/providers/app-providers";
import { FONT_FAMILY } from "@/theme/typography";

void SplashScreen.preventAutoHideAsync();
configureNotifications();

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
        <Text className="px-6 text-center text-foreground">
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

function RootNavigator() {
  const { isLoading, session } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hide();
    }
  }, [isLoading]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="callback" />
      <Stack.Screen name="reset-password" />
      <Stack.Protected guard={!session} redirectTo="(app)">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={Boolean(session)} redirectTo="(auth)">
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}
