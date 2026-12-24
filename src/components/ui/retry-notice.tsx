import { cn } from "@/utils/cn";
import { Button } from "./button";
import { Notice } from "./notice";
import { View } from "react-native";
import { OfflineState } from "./offline-state";
import { useIsOffline } from "@/lib/connection";

export type RetryNoticeProps = {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
  /** The screen has nothing else to show, so being offline fills it. */
  isFirstLoad?: boolean;
  className?: string;
};

export function RetryNotice({
  message,
  onRetry,
  isRetrying,
  isFirstLoad = false,
  className,
}: RetryNoticeProps) {
  const isOffline = useIsOffline();
  if (isOffline && isFirstLoad)
    return <OfflineState className={className} isRetrying={isRetrying} onRetry={onRetry} />;
  return (
    <View className={cn("gap-space-2xs", className)}>
      <Notice message={isOffline ? `No internet. ${message}` : message} />
      <Button variant="link" title="Try again" loading={isRetrying} onPress={onRetry} />
    </View>
  );
}
