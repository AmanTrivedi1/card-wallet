import { Button } from "./button";
import type { ReactNode } from "react";
import { ScreenArea } from "./screen-area";
import { Link, type Href } from "expo-router";
import { OfflineState } from "./offline-state";
import { useIsOffline } from "@/lib/connection";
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
  corner?: ReactNode;
  children?: ReactNode;
};

export function StatusScreen({
  title,
  message,
  action,
  loading = false,
  onRetry,
  isRetrying,
  corner,
  children,
}: StatusScreenProps) {
  const isOffline = useIsOffline();
  return (
    <ScreenArea>
      <View className="flex-1 items-center justify-center gap-space-sm px-screen">
        {loading ? <ActivityIndicator className="text-accent" /> : null}
        {isOffline && onRetry ? (
          <OfflineState isRetrying={isRetrying} onRetry={onRetry} />
        ) : (
          <>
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
          </>
        )}
        {action ? (
          <Link href={action.href} asChild>
            <Pressable accessibilityRole="link" className="mt-space-md py-space-sm">
              <Text className="type-row-title text-accent">{action.label}</Text>
            </Pressable>
          </Link>
        ) : null}
        {children ? <View className="mt-space-md self-stretch">{children}</View> : null}
        {corner ? <View className="absolute top-screen-top right-screen">{corner}</View> : null}
      </View>
    </ScreenArea>
  );
}
