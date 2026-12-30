import { Text, View } from "react-native";
import { useIsOffline } from "@/lib/connection";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { CreditCard, Plus } from "lucide-react-native";
import { InfoButton } from "@/components/ui/info-button";
import { EmptyState } from "@/components/ui/empty-state";
import { RetryNotice } from "@/components/ui/retry-notice";
import { useBills } from "@/features/bills/hooks/use-bills";
import { ScreenHeader } from "@/components/ui/screen-header";
import { BillList } from "@/features/bills/components/bill-list";
import { calendarIllustration } from "@/components/ui/illustrations";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { PayBillSheet } from "@/features/bills/components/pay-bill-sheet";
import { BillsSkeleton } from "@/features/bills/components/bills-skeleton";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { RecurringBills } from "@/features/split/recurring/components/recurring-bills";
import { useRecurringBills } from "@/features/split/recurring/hooks/use-recurring-bills";
import { CARD_ERROR_MESSAGES, CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";

export default function BillsScreen() {
  const {
    monthLabel,
    hasBills,
    unpaid,
    paid,
    togglePaid,
    undoingId,
    undoError,
    paySheet,
    reminderInfo,
    areRemindersBlocked,
    openNotificationSettings,
    isLoading,
    isLoadingError,
    isRefetchError,
    isRetrying,
    retry,
    openBill,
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
        action={
          reminderInfo ? (
            <InfoButton title={CARD_BILLS_MESSAGES.reminderTitle} message={reminderInfo} />
          ) : undefined
        }
      />

      {isRefetchError ? <CardRefreshNotice isRetrying={isRetrying} onRetry={retry} /> : null}
      {isLoading || (!hasBills && isSharedPending) ? (
        <BillsSkeleton />
      ) : isLoadingError ? (
        <RetryNotice
          isFirstLoad
          className="mt-space-3xl flex-1"
          message={CARD_ERROR_MESSAGES.loadFailed}
          onRetry={retry}
        />
      ) : !hasBills ? (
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
          <View className="mt-space-xl gap-space-md">
            {undoError ? <Notice message={undoError} /> : null}
            <BillList
              unpaid={unpaid}
              paid={paid}
              undoingId={undoingId}
              onOpen={openBill}
              onTogglePaid={togglePaid}
            />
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
          ) : reminderInfo ? null : (
            <Text className="mt-space-md type-description text-muted-foreground">
              {CARD_BILLS_MESSAGES.reminderNone}
            </Text>
          )}
        </>
      )}
      {isUnreachable ? null : <RecurringBills className="mt-space-2xl" />}
      <PayBillSheet {...paySheet} />
    </Screen>
  );
}
