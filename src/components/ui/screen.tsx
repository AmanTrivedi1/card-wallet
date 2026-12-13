import type { PropsWithChildren } from "react";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { cn } from "@/lib/utils";

export type ScreenProps = PropsWithChildren<{
  contentClassName?: string;
}>;

/** Full-screen layout for screens without a form: safe area and scrolling. */
export function Screen({ children, contentClassName }: ScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName={cn("grow px-6 pt-8 pb-5", contentClassName)}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
