import { View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { Skeleton } from "@/components/ui/skeleton";
import { IconButton } from "@/components/ui/icon-button";
import { SafeAreaView } from "react-native-safe-area-context";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { ListHeading } from "@/features/split/shared/list-heading";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { SEARCH_MESSAGES } from "@/features/split/search/search.messages";
import { ScreenHeaderSkeleton } from "@/components/ui/screen-header-skeleton";
import { BalanceCard } from "@/features/split/balances/components/balance-card";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { Ban, ChartPie, Search, Settings, SlidersHorizontal } from "lucide-react-native";
import { AddExpenseButton } from "@/features/split/expenses/components/add-expense-button";
import { DatedExpenseRowsSkeleton } from "@/features/split/expenses/components/dated-expense-rows-skeleton";

const HEADING_ICONS = [
  { icon: Search, label: SEARCH_MESSAGES.open },
  { icon: ChartPie, label: GROUP_MESSAGES.totals },
  { icon: SlidersHorizontal, label: GROUP_MESSAGES.filter, className: "-mr-space-sm" },
];

export type LedgerSkeletonProps = { kind: "group" | "friend" };

export function LedgerSkeleton({ kind }: LedgerSkeletonProps) {
  const { colors } = useTheme();
  const isGroup = kind === "group";
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-1 px-screen pt-screen-top">
        <View className="gap-space-md">
          <ScreenHeaderSkeleton
            back="/split"
            action={
              <IconButton
                disabled
                variant="square"
                icon={isGroup ? Settings : Ban}
                label={isGroup ? GROUP_MESSAGES.settings : INVITE_MESSAGES.block}
              />
            }
          />
          <BalanceCard
            isPending
            detail={
              <SkeletonGroup isSilent className="min-h-10 justify-center">
                <Skeleton text="type-description" className="w-2/3" />
              </SkeletonGroup>
            }
          />
          <ListHeading>
            {isGroup &&
              HEADING_ICONS.map((item) => (
                <IconButton key={item.label} disabled color={colors.mutedForeground} {...item} />
              ))}
          </ListHeading>
        </View>
        <DatedExpenseRowsSkeleton hasContext={!isGroup} />
        <AddExpenseButton />
      </View>
    </SafeAreaView>
  );
}
