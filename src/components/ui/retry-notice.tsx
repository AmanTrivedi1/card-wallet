import { cn } from "@/utils/cn";
import { Button } from "./button";
import { Notice } from "./notice";
import { View } from "react-native";

export type RetryNoticeProps = {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
};

/** A failed load inside a screen. When the whole screen failed, use StatusScreen with onRetry. */
export function RetryNotice({ message, onRetry, isRetrying, className }: RetryNoticeProps) {
  return (
    <View className={cn("gap-space-2xs", className)}>
      <Notice message={message} />
      <Button variant="link" title="Try again" loading={isRetrying} onPress={onRetry} />
    </View>
  );
}
