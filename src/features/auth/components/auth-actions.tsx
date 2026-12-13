import type { PropsWithChildren } from "react";
import { View } from "react-native";
import { cn } from "@/lib/utils";

type AuthActionsProps = PropsWithChildren<{
  className?: string;
}>;

/** Pins a screen's main actions to the bottom of an AuthScreen. */
export function AuthActions({ children, className }: AuthActionsProps) {
  return <View className={cn("flex-1 justify-end gap-7 pt-10 pb-3", className)}>{children}</View>;
}
