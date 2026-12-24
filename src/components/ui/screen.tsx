import { cn } from "@/utils/cn";
import { ScrollView } from "react-native";
import { ScreenArea } from "./screen-area";
import type { PropsWithChildren } from "react";

export type ScreenProps = PropsWithChildren<{
  contentClassName?: string;
}>;

export function Screen({ children, contentClassName }: ScreenProps) {
  return (
    <ScreenArea>
      <ScrollView
        className="flex-1"
        contentContainerClassName={cn("grow px-screen pt-screen-top pb-space-lg", contentClassName)}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </ScreenArea>
  );
}
