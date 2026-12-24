import { View } from "react-native";
import { useIsOffline } from "@/lib/connection";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { CreditCard, Plus } from "lucide-react-native";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { useBills } from "@/features/bills/hooks/use-bills";
import { ScreenHeader } from "@/components/ui/screen-header";
import { BillRow } from "@/features/bills/components/bill-row";
import { calendarIllustration } from "@/components/ui/illustrations";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { BillsSkeleton } from "@/features/bills/components/bills-skeleton";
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
    isRetrying,
    retry,
    openCard,
    hasCards,
    openWallet,
    openAddCard,
  } = useBills();
  const isUnreachable = useIsOffline() && isLoadingError;
  const { data: sharedBills, isPending: isSharedPending } = useRecurringBills();

  return (
    <Screen contentClassName="pb-tab-bar">
      <ScreenHeader
        context={monthLabel}
        title={CARD_BILLS_MESSAGES.titleStart}
        accent={CARD_BILLS_MESSAGES.titleAccent}
      />

      {isRefetchError ? <CardRefreshNotice isRetrying={isRetrying} onRetry={retry} /> : null}
      {isLoading || (bills.length === 0 && isSharedPending) ? (
        <BillsSkeleton />
      ) : isLoadingError ? (
        <RetryNotice
          isFirstLoad
          className="mt-space-3xl flex-1"
          message={CARD_ERROR_MESSAGES.loadFailed}
          onRetry={retry}
        />
      ) : bills.length === 0 ? (
        sharedBills?.length === 0 && (
          <EmptyState
            className="flex-1"
            illustration={calendarIllustration}
            title={CARD_BILLS_MESSAGES.emptyTitle}
            accent={CARD_BILLS_MESSAGES.emptyAccent}
            description={hasCards ? CARD_BILLS_MESSAGES.emptyBody : CARD_BILLS_MESSAGES.noCardsBody}
          >
            {hasCards ? (
              <Button
                icon={CreditCard}
                title={CARD_BILLS_MESSAGES.openCards}
                onPress={openWallet}
              />
            ) : (
              <Button icon={Plus} title={CARD_HOME_MESSAGES.addCard} onPress={openAddCard} />
            )}
          </EmptyState>
        )
      ) : (
        <>
          <FieldLabel className="mt-space-xl mb-space-sm" label={CARD_BILLS_MESSAGES.comingUp} />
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
      {isUnreachable ? null : <RecurringBills className="mt-space-2xl" />}
    </Screen>
  );
}
