import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { AccentText } from "@/components/ui/accent-text";
import { FieldLabel } from "@/components/ui/field-label";
import { useBills } from "@/features/bills/hooks/use-bills";
import { ActivityIndicator, Text, View } from "react-native";
import { BillRow } from "@/features/bills/components/bill-row";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { BillReminderNote } from "@/features/bills/components/bill-reminder-note";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { RecurringBills } from "@/features/split/recurring/components/recurring-bills";
import { useRecurringBills } from "@/features/split/recurring/hooks/use-recurring-bills";
import { CARD_ERROR_MESSAGES, CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";

export default function BillsScreen() {
  const {
    monthLabel,
    bills,
    reminderDays,
    areRemindersBlocked,
    openNotificationSettings,
    isLoading,
    isLoadingError,
    isRefetchError,
    retry,
    openCard,
  } = useBills();
  const { data: sharedBills } = useRecurringBills();

  return (
    <Screen contentClassName="pt-space-xl pb-tab-bar">
      <Text className="font-body text-caption text-muted-foreground">{monthLabel}</Text>
      <Text className="mt-space-2xs font-display text-display-sm tracking-display text-foreground">
        {CARD_BILLS_MESSAGES.titleStart}
        <AccentText>{CARD_BILLS_MESSAGES.titleAccent}</AccentText>
      </Text>

      {isRefetchError ? <CardRefreshNotice onRetry={retry} /> : null}
      {isLoading ? (
        <View className="mt-space-4xl items-center gap-space-sm">
          <ActivityIndicator className="text-accent" />
          <Text className="font-body text-sm text-muted-foreground">
            {CARD_HOME_MESSAGES.loading}
          </Text>
        </View>
      ) : isLoadingError ? (
        <View className="mt-space-3xl gap-space-md">
          <Notice message={CARD_ERROR_MESSAGES.loadFailed} />
          <Button variant="secondary" title="Try again" onPress={retry} />
        </View>
      ) : bills.length === 0 ? (
        sharedBills?.length === 0 && (
          <View className="mt-space-4xl items-center gap-space-xs px-space-md">
            <Text className="text-center font-display text-display-sm text-foreground">
              {CARD_BILLS_MESSAGES.emptyTitle}
            </Text>
            <Text className="text-center font-body text-sm text-muted-foreground">
              {CARD_BILLS_MESSAGES.emptyBody}
            </Text>
          </View>
        )
      ) : (
        <>
          <FieldLabel className="mt-space-2xl mb-space-sm" label={CARD_BILLS_MESSAGES.comingUp} />
          <View className="gap-space-sm">
            {bills.map((bill) => (
              <BillRow
                key={bill.card.id}
                bill={bill}
                isNext={bill.daysUntil === bills[0]?.daysUntil}
                onPress={() => openCard(bill.card.id)}
              />
            ))}
          </View>
          {areRemindersBlocked ? (
            <View className="mt-space-md gap-space-2xs">
              <Notice message={CARD_BILLS_MESSAGES.reminderBlocked} />
              <Button
                variant="link"
                title={CARD_BILLS_MESSAGES.openSettings}
                onPress={openNotificationSettings}
              />
            </View>
          ) : (
            <BillReminderNote className="mt-space-md" reminderDays={reminderDays} />
          )}
        </>
      )}
      <RecurringBills className="mt-space-2xl" />
    </Screen>
  );
}
