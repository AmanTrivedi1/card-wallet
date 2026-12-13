import { Link, type Href } from "expo-router";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type StatusAction = {
  label: string;
  href: Href;
};

export type StatusScreenProps = {
  title?: string;
  message: string;
  action?: StatusAction;
  loading?: boolean;
  /** Extra content under the message, e.g. a "Try again" button. */
  children?: ReactNode;
};

/** A full-screen centered message, used for loading, success and error states. */
export function StatusScreen({
  title,
  message,
  action,
  loading = false,
  children,
}: StatusScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-1 items-center justify-center gap-3 px-6">
        {loading ? <ActivityIndicator className="text-accent" /> : null}
        {title ? (
          <Text className="text-center font-display text-display-sm text-foreground">{title}</Text>
        ) : null}
        <Text className="text-center font-body text-sm text-muted-foreground">{message}</Text>
        {action ? (
          <Link href={action.href} asChild>
            <Pressable accessibilityRole="link" className="mt-4 py-3">
              <Text className="font-body-semibold text-md text-accent">{action.label}</Text>
            </Pressable>
          </Link>
        ) : null}
        {children ? <View className="mt-4 self-stretch">{children}</View> : null}
      </View>
    </SafeAreaView>
  );
}
