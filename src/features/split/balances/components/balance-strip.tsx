import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Skeleton } from "@/components/ui/skeleton";
import { Pressable, Text, View } from "react-native";
import { CompactBalanceText } from "./compact-balance-text";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ChevronRight, CircleCheck } from "lucide-react-native";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import type { CompactBalance } from "@/features/split/balances/utils/compact-balance";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type BalanceStripProps = {
  balance?: CompactBalance;
  isPending: boolean;
  onPress: () => void;
};
export function BalanceStrip({ balance, isPending, onPress }: BalanceStripProps) {
  const { colors } = useTheme();
  return (
    <View className="min-h-touch flex-row items-center justify-between gap-space-xs border-b border-border bg-card px-space-md">
      <ScreenCaptureGuard />
      <View className="flex-1 flex-row items-center gap-space-xs py-space-xs">
        {balance?.state === "settled" && <CircleCheck color={colors.success} size={ICON_SIZE.lg} />}
        {balance ? (
          <CompactBalanceText isInline balance={balance} />
        ) : isPending ? (
          <SkeletonGroup className="flex-1">
            <Skeleton text="type-strong" className="w-1/3" />
          </SkeletonGroup>
        ) : (
          <Text className="type-description text-muted-foreground">{messages.unavailable}</Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        className="min-h-touch flex-row items-center gap-space-2xs active:opacity-70"
        onPress={onPress}
      >
        <Text className="type-strong text-accent">{messages.view}</Text>
        <ChevronRight color={colors.accent} size={ICON_SIZE.sm} />
      </Pressable>
    </View>
  );
}
