import { View } from "react-native";
import type { PropsWithChildren } from "react";

export type ScreenFooterProps = PropsWithChildren;

export function ScreenFooter({ children }: ScreenFooterProps) {
  return (
    <View className="gap-space-sm border-t border-border bg-background px-screen py-footer">
      {children}
    </View>
  );
}
