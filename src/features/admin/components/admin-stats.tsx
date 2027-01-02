import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { formatCount } from "@/utils/format";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import type { AdminSummary } from "@/features/admin/admin.schemas";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";

const STATS = ["people", "openedThisWeek", "onNewest", "notificationsOn"] as const;

export type AdminStatsProps = { summary: AdminSummary | undefined };

export function AdminStats({ summary }: AdminStatsProps) {
  return (
    <View className="flex-row flex-wrap gap-space-sm">
      {STATS.map((stat) => (
        <Card key={stat} className="min-w-[45%] flex-1 gap-space-xs">
          <FieldLabel label={messages.stats[stat]} />
          {summary ? (
            <Text className="type-amount-sm text-foreground">{formatCount(summary[stat])}</Text>
          ) : (
            <Skeleton text="type-amount-sm" className="w-1/3" />
          )}
        </Card>
      ))}
    </View>
  );
}
