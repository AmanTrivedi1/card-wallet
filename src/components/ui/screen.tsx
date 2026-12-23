import { cn } from "@/utils/cn";
import { ScrollView } from "react-native";
import type { PropsWithChildren } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

export type ScreenProps = PropsWithChildren<{
  contentClassName?: string;
}>;

export function Screen({ children, contentClassName }: ScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName={cn("grow px-screen pt-screen-top pb-space-lg", contentClassName)}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
