import { Button } from "./button";
import type { ReactNode } from "react";
import { Link, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

type StatusAction = {
  label: string;
  href: Href;
};

export type StatusScreenProps = {
  title?: string;
  message: string;
  action?: StatusAction;
  loading?: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
  children?: ReactNode;
};

export function StatusScreen({
  title,
  message,
  action,
  loading = false,
  onRetry,
  isRetrying,
  children,
}: StatusScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-1 items-center justify-center gap-space-sm px-screen">
        {loading ? <ActivityIndicator className="text-accent" /> : null}
        {title ? (
          <Text accessibilityRole="header" className="text-center type-title text-foreground">
            {title}
          </Text>
        ) : null}
        <Text className="text-center type-description text-muted-foreground">{message}</Text>
        {onRetry ? (
          <Button
            className="mt-space-md self-stretch"
            title="Try again"
            loading={isRetrying}
            onPress={onRetry}
          />
        ) : null}
        {action ? (
          <Link href={action.href} asChild>
            <Pressable accessibilityRole="link" className="mt-space-md py-space-sm">
              <Text className="type-row-title text-accent">{action.label}</Text>
            </Pressable>
          </Link>
        ) : null}
        {children ? <View className="mt-space-md self-stretch">{children}</View> : null}
      </View>
    </SafeAreaView>
  );
}
