import { useState } from "react";
import { router } from "expo-router";
import { ExpenseRow } from "./expense-row";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { CreditCard } from "lucide-react-native";
import { ExpenseHeading } from "./expense-heading";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ActivityIndicator, Text, View } from "react-native";
import { GROUP_ICONS } from "@/features/split/groups/groups.constants";
import { useLedgerChoices } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type LedgerPickerProps = {
  purchase?: string;
};

export function LedgerPicker({ purchase }: LedgerPickerProps) {
  const [search, setSearch] = useState("");
  const { groups, friends, ...choices } = useLedgerChoices(search);
  const startExpense = (ledger: { groupId: string } | { friendLedgerId: string }) =>
    router.navigate({
      pathname: "/split/expenses/new",
      params: purchase ? { ...ledger, purchase } : ledger,
    });
  return (
    <FormScreen sensitive contentClassName="gap-space-md">
      <ExpenseHeading title={messages.split} accent={messages.with} />
      {!purchase && (
        <View className="rounded-xl border border-border bg-card px-card">
          <ExpenseRow
            title={messages.fromCard}
            detail={messages.fromCardHint}
            icon={CreditCard}
            onPress={() => router.navigate("/split/purchases/choose")}
          />
        </View>
      )}
      <FieldLabel label={messages.search} />
      <Input accessibilityLabel={messages.search} value={search} onChangeText={setSearch} />
      {choices.isLoading && (
        <ActivityIndicator accessibilityLabel={messages.loading} className="text-accent" />
      )}
      {choices.hasFailed && (
        <>
          <Notice message={messages.failed} />
          <Button title={messages.retry} variant="link" onPress={choices.retry} />
        </>
      )}
      {choices.isEmpty && (
        <Text className="font-body text-sm text-muted-foreground">
          {choices.isFiltered ? messages.noMatch : messages.empty}
        </Text>
      )}
      {groups.length > 0 && (
        <>
          <FieldLabel label={messages.groups} />
          <View className="rounded-xl border border-border bg-card px-card">
            {groups.map((group) => (
              <ExpenseRow
                key={group.id}
                title={group.name}
                icon={GROUP_ICONS[group.type]}
                onPress={() => startExpense({ groupId: group.id })}
              />
            ))}
          </View>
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
          <View className="rounded-xl border border-border bg-card px-card">
            {friends.map((friend) => (
              <ExpenseRow
                key={friend.id}
                title={friend.name}
                onPress={() => startExpense({ friendLedgerId: friend.ledger_id })}
              />
            ))}
          </View>
        </>
      )}
    </FormScreen>
  );
}
