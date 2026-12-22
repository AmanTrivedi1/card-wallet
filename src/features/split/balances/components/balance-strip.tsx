import { ChevronRight, CircleCheck } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import type { CompactBalance } from "@/features/split/balances/utils/compact-balance";
import { useTheme } from "@/theme/use-theme";
import { CompactBalanceText } from "./compact-balance-text";

export type BalanceStripProps = {
  /** Leave out while the balances are missing. */
  balance?: CompactBalance;
  isPending: boolean;
  onPress: () => void;
};
export function BalanceStrip({ balance, isPending, onPress }: BalanceStripProps) {
  const { colors } = useTheme();
  return (
    <View className="min-h-12 flex-row items-center justify-between gap-2 border-b border-border bg-card px-4">
      <ScreenCaptureGuard />
      <View className="flex-1 flex-row items-center gap-2 py-2">
        {balance?.state === "settled" && <CircleCheck color={colors.success} size={20} />}
        {balance ? (
          <CompactBalanceText isInline balance={balance} />
        ) : (
          <Text className="font-body text-sm text-muted-foreground">
            {isPending ? messages.loading : messages.unavailable}
          </Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        className="min-h-12 flex-row items-center gap-1 active:opacity-70"
        onPress={onPress}
      >
        <Text className="font-body-semibold text-sm text-accent">{messages.view}</Text>
        <ChevronRight color={colors.accent} size={16} />
      </Pressable>
    </View>
  );
}
