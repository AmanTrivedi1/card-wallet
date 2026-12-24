import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { Skeleton } from "@/components/ui/skeleton";
import { IconButton } from "@/components/ui/icon-button";
import { BackButton } from "@/components/ui/back-button";
import { SafeAreaView } from "react-native-safe-area-context";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { SEARCH_MESSAGES } from "@/features/split/search/search.messages";
import { BALANCE_MESSAGES } from "@/features/split/balances/balances.messages";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { AddExpenseButton } from "@/features/split/expenses/components/add-expense-button";
import { DatedExpenseRowsSkeleton } from "@/features/split/expenses/components/dated-expense-rows-skeleton";
import {
  Ban,
  ChartPie,
  ChevronRight,
  Search,
  Settings,
  SlidersHorizontal,
} from "lucide-react-native";

export type LedgerSkeletonProps = { kind: "group" | "friend" };

export function LedgerSkeleton({ kind }: LedgerSkeletonProps) {
  const { colors } = useTheme();
  const isGroup = kind === "group";
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="min-h-40 justify-between overflow-hidden bg-card px-space-md pt-space-2xs pb-space-sm">
        <View className="-mx-space-xs flex-row justify-between">
          <BackButton fallback="/split" />
          <IconButton
            disabled
            icon={isGroup ? Settings : Ban}
            label={isGroup ? GROUP_MESSAGES.settings : INVITE_MESSAGES.block}
          />
        </View>
        <SkeletonGroup isSilent>
          <Skeleton text="type-title-lg" className="w-1/2" />
          <View className="min-h-10 justify-center">
            <Skeleton text="type-strong" className="w-1/3" />
          </View>
        </SkeletonGroup>
      </View>
      <SkeletonGroup isSilent>
        <View className="min-h-touch flex-row items-center justify-between border-b border-border bg-card px-space-md">
          <Skeleton text="type-strong" className="w-1/4" />
          <View className="flex-row items-center gap-space-2xs">
            <Text className="type-strong text-accent">{BALANCE_MESSAGES.view}</Text>
            <ChevronRight color={colors.accent} size={ICON_SIZE.sm} />
          </View>
        </View>
      </SkeletonGroup>
      <View
        className={cn(
          "mx-space-md flex-row items-center border-b border-border",
          isGroup ? "min-h-row-compact" : "py-space-sm",
        )}
      >
        <SkeletonGroup isSilent className="flex-1">
          <Skeleton text="type-section" className="w-3/5" />
        </SkeletonGroup>
        {isGroup ? (
          <>
            <IconButton
              disabled
              icon={Search}
              label={SEARCH_MESSAGES.open}
              color={colors.mutedForeground}
            />
            <IconButton
              disabled
              icon={ChartPie}
              label={GROUP_MESSAGES.totals}
              color={colors.mutedForeground}
            />
            <IconButton
              disabled
              icon={SlidersHorizontal}
              label={GROUP_MESSAGES.filter}
              color={colors.mutedForeground}
              className="-mr-space-xs"
            />
          </>
        ) : null}
      </View>
      <View className="flex-1">
        <DatedExpenseRowsSkeleton hasContext={kind === "friend"} />
        <AddExpenseButton />
      </View>
    </SafeAreaView>
  );
}
