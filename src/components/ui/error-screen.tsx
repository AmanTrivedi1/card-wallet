import { useEffect } from "react";
import { StatusScreen } from "./status-screen";
import { Pressable, Text } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import type { ErrorBoundaryProps } from "expo-router";

export type ErrorScreenProps = Pick<ErrorBoundaryProps, "retry">;

// Avoid Button here: the theme it needs may be what failed.
export function ErrorScreen({ retry }: ErrorScreenProps) {
  useEffect(() => SplashScreen.hide(), []);

  return (
    <StatusScreen title="Something went wrong" message="Try again, or restart the app.">
      <Pressable
        accessibilityRole="button"
        className="items-center py-space-sm active:opacity-70"
        onPress={() => void retry()}
      >
        <Text className="font-body-semibold text-md text-accent">Try again</Text>
      </Pressable>
    </StatusScreen>
  );
}
