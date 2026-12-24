import { cn } from "@/utils/cn";
import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { BackButton } from "@/components/ui/back-button";
import { SafeAreaView } from "react-native-safe-area-context";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { AddExpenseButton } from "@/features/split/expenses/components/add-expense-button";
import { DatedExpenseRowsSkeleton } from "@/features/split/expenses/components/dated-expense-rows-skeleton";

export type LedgerSkeletonProps = { kind: "group" | "friend" };

export function LedgerSkeleton({ kind }: LedgerSkeletonProps) {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="min-h-40 justify-between overflow-hidden bg-card px-space-md pt-space-2xs pb-space-sm">
        <View className="-mx-space-xs flex-row">
          <BackButton fallback="/split" />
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
          <Skeleton text="type-strong" className="w-1/4" />
        </View>
        <View
          className={cn(
            "mx-space-md justify-center border-b border-border",
            kind === "group" ? "min-h-row-compact" : "py-space-sm",
          )}
        >
          <Skeleton text="type-section" className="w-2/5" />
        </View>
      </SkeletonGroup>
      <View className="flex-1">
        <DatedExpenseRowsSkeleton hasContext={kind === "friend"} />
        <AddExpenseButton />
      </View>
    </SafeAreaView>
  );
}
