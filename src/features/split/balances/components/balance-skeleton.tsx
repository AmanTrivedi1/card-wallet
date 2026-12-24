import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type BalanceSkeletonProps = { isFriend: boolean };

/** Matches CurrencyBalance for one currency. A friend has no "get back" and "owe" amounts. */
export function BalanceSkeleton({ isFriend }: BalanceSkeletonProps) {
  return (
    <SkeletonGroup className="mt-space-md">
      <Card className="gap-space-xs">
        <View className="flex-row items-center justify-between py-space-xs">
          <FieldLabel label={messages.net} />
          <Skeleton text="type-strong" className="w-16" />
        </View>
        <Skeleton text="type-amount" className="w-1/2" />
        <Skeleton text="type-description" className="w-1/4" />
        {isFriend ? null : (
          <View className="mt-space-xs flex-row gap-space-lg border-t border-border pt-space-sm">
            {[messages.receive, messages.owe].map((label) => (
              <View key={label}>
                <Text className="type-description text-muted-foreground">{label}</Text>
                <Skeleton text="type-strong" className="w-16" />
              </View>
            ))}
          </View>
        )}
      </Card>
    </SkeletonGroup>
  );
}
