import type { ReactNode } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { CircleCheck } from "lucide-react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import type { CoverArt } from "@/features/split/shared/cover-shades";
import { CoverPicture } from "@/features/split/shared/cover-picture";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { canSettle, type CompactBalance } from "@/features/split/balances/utils/compact-balance";

const AMOUNT_ROW = "min-h-11 flex-row items-center gap-space-xs";

export type BalanceCardProps = {
  art?: CoverArt;
  balance?: CompactBalance;
  isPending: boolean;
  detail: ReactNode;
  onSettle?: () => void;
  onView?: () => void;
};

export function BalanceCard({
  art,
  balance,
  isPending,
  detail,
  onSettle,
  onView,
}: BalanceCardProps) {
  const { colors } = useTheme();
  const status = balance?.status ?? messages.unavailable;
  return (
    <Card variant="flush" className="flex-row">
      <ScreenCaptureGuard />
      <View className="flex-3 p-space-lg">
        {isPending ? (
          <SkeletonGroup isSilent={!art}>
            <Skeleton text="type-label" className="w-1/2" />
            <View className={AMOUNT_ROW}>
              <Skeleton text="type-amount" className="w-3/4" />
            </View>
          </SkeletonGroup>
        ) : (
          <>
            <FieldLabel label={balance?.amount ? status : messages.net} />
            <View className={AMOUNT_ROW}>
              {balance?.state === "settled" && (
                <CircleCheck color={colors.success} size={ICON_SIZE.xl} />
              )}
              {balance?.amount ? (
                <Text
                  adjustsFontSizeToFit
                  numberOfLines={1}
                  className="flex-1 type-amount text-foreground"
                >
                  {balance.amount}
                </Text>
              ) : (
                <Text className="flex-1 type-section text-foreground">{status}</Text>
              )}
            </View>
          </>
        )}
        {balance?.more && <Text className="type-small text-muted-foreground">{balance.more}</Text>}
        {detail}
        <View className="flex-row flex-wrap gap-x-space-lg">
          {canSettle(balance) && (
            <Button
              variant="link"
              hitSlop={8}
              title={SETTLEMENT_MESSAGES.settle}
              onPress={onSettle}
            />
          )}
          <Button
            variant="link"
            hitSlop={8}
            disabled={!onView}
            title={messages.open}
            accessibilityLabel={messages.view}
            onPress={onView}
          />
        </View>
      </View>
      <View className="flex-2 bg-track" pointerEvents="none">
        {art ? (
          <View className="absolute inset-0">
            <CoverPicture art={art} anchor="right" />
          </View>
        ) : (
          <Skeleton className="flex-1 rounded-none" />
        )}
      </View>
    </Card>
  );
}
