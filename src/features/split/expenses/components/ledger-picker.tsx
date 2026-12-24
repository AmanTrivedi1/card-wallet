import { useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { RetryNotice } from "@/components/ui/retry-notice";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { peopleIllustration } from "@/components/ui/illustrations";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useLedgerChoices } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type LedgerPickerProps = {
  purchase?: string;
};

export function LedgerPicker({ purchase }: LedgerPickerProps) {
  const { colors } = useTheme();
  const [search, setSearch] = useState("");
  const { groups, friends, ...choices } = useLedgerChoices(search);
  const startExpense = (ledger: { groupId: string } | { friendLedgerId: string }) =>
    router.navigate({
      pathname: "/split/expenses/new",
      params: purchase ? { ...ledger, purchase } : ledger,
    });
  return (
    <FormScreen sensitive contentClassName="gap-space-md">
      <ScreenHeader
        back="/split"
        title={messages.split}
        accent={messages.with}
        action={
          !purchase && (
            <IconButton
              icon={CreditCard}
              label={messages.fromCard}
              variant="square"
              color={colors.accent}
              onPress={() => router.navigate("/split/purchases/choose")}
            />
          )
        }
      />
      <FieldLabel label={messages.search} />
      <Input accessibilityLabel={messages.search} value={search} onChangeText={setSearch} />
      {choices.isLoading && (
        <SkeletonGroup className="gap-space-md">
          <FieldLabel label={messages.groups} />
          <Card variant="list">
            <ExpenseRowsSkeleton hasDetail={false} />
          </Card>
        </SkeletonGroup>
      )}
      {choices.hasFailed && (
        <RetryNotice
          message={messages.failed}
          isRetrying={choices.isRetrying}
          onRetry={choices.retry}
        />
      )}
      {choices.isEmpty && choices.isFiltered && (
        <Text className="type-description text-muted-foreground">{messages.noMatch}</Text>
      )}
      {choices.isEmpty && !choices.isFiltered && (
        <EmptyState
          illustration={peopleIllustration}
          title={messages.emptyTitle}
          accent={messages.emptyAccent}
          description={messages.empty}
        >
          <Button
            title={GROUP_MESSAGES.create}
            onPress={() => router.navigate("/split/groups/new")}
          />
        </EmptyState>
      )}
      {groups.length > 0 && (
        <>
          <FieldLabel label={messages.groups} />
          <Card variant="list">
            {groups.map((group) => (
              <ExpenseRow
                key={group.id}
                title={group.name}
                icon={GROUP_ICONS[group.type]}
                onPress={() => startExpense({ groupId: group.id })}
              />
            ))}
          </Card>
        </>
      )}
      {choices.hasMoreGroups && (
        <Button
          title={messages.more}
          variant="link"
          loading={choices.isLoadingMore}
          onPress={choices.loadMoreGroups}
        />
      )}
      {friends.length > 0 && (
        <>
          <FieldLabel label={messages.friends} />
          <Card variant="list">
            {friends.map((friend) => (
              <ExpenseRow
                key={friend.id}
                title={friend.name}
                onPress={() => startExpense({ friendLedgerId: friend.ledger_id })}
              />
            ))}
          </Card>
        </>
      )}
    </FormScreen>
  );
}
