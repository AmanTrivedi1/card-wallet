import { Text, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { StatementCardRow } from "./statement-card-row";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
import { StatementSpendCard } from "./statement-spend-card";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenActions } from "@/components/ui/screen-actions";
import { StatementCategorySheet } from "./statement-category-sheet";
import { StatementTransactionList } from "./statement-transaction-list";
import { isPurchase } from "@/features/statements/utils/purchase-source";
import { formatStatementCoverage } from "@/features/statements/utils/statement-date";
import { STATEMENT_DETAILS_MESSAGES } from "@/features/statements/statements.messages";
import { useCategoryOverride } from "@/features/statements/hooks/use-category-override";
import type {
  StatementDetailsContent,
  StatementDetailsState,
} from "@/features/statements/hooks/use-statement-details";

export type StatementDetailsViewProps = {
  content: Extract<StatementDetailsContent, { status: "ready" }>;
  details: StatementDetailsState;
};

export function StatementDetailsView({ content, details }: StatementDetailsViewProps) {
  const { saved, payload, spend } = content;
  const categories = useCategoryOverride(saved, payload);
  const { editing } = categories;
  const period = formatStatementCoverage(saved);

  const header = (
    <>
      <View className="flex-row items-center gap-space-sm">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          {STATEMENT_DETAILS_MESSAGES.titleStart}
          <AccentText>{STATEMENT_DETAILS_MESSAGES.titleAccent}</AccentText>
        </Text>
      </View>
      <Text className="mt-space-xs mb-space-xl font-body text-sm text-muted-foreground">
        {period}
      </Text>

      <StatementCardRow card={details.card} statementLastFour={payload.cardLastFour} />
      {payload.verification === "unverified" ? (
        <Text className="mt-space-sm font-body text-caption text-muted-foreground">
          {STATEMENT_DETAILS_MESSAGES.unverified}
        </Text>
      ) : null}
      <StatementSpendCard className="mt-space-md" spend={spend} />
    </>
  );

  const footer = (
    <>
      {details.deleteError ? (
        <Notice className="mt-space-xl" message={details.deleteError} />
      ) : null}
      <ScreenActions>
        <Button
          variant="destructive"
          icon={Trash2}
          title={STATEMENT_DETAILS_MESSAGES.deleteStatement}
          onPress={details.openDelete}
        />
      </ScreenActions>
    </>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <StatementTransactionList
        transactions={payload.transactions}
        header={header}
        footer={footer}
        categoryOf={categories.categoryOf}
        onPressTransaction={categories.open}
      />
      {editing && categories.currentCategory ? (
        <StatementCategorySheet
          key={editing.id}
          transaction={editing}
          merchant={categories.merchant}
          currentCategory={categories.currentCategory}
          hasMerchantRule={categories.hasMerchantRule}
          isSaving={categories.isSaving}
          error={categories.error}
          onSave={categories.save}
          onForgetMerchantRule={categories.forgetMerchantRule}
          onSplit={
            isPurchase(editing)
              ? () => {
                  categories.close();
                  details.splitPurchase(payload, editing.id);
                }
              : undefined
          }
          onClose={categories.close}
        />
      ) : null}
      <ConfirmSheet
        isOpen={details.isDeleteOpen}
        onClose={details.closeDelete}
        onConfirm={details.removeStatement}
        icon={Trash2}
        title={
          <>
            {STATEMENT_DETAILS_MESSAGES.deleteTitleStart}
            <AccentText>{STATEMENT_DETAILS_MESSAGES.deleteTitleAccent}</AccentText>
            {STATEMENT_DETAILS_MESSAGES.deleteTitleEnd}
          </>
        }
        message={STATEMENT_DETAILS_MESSAGES.deleteBody(period)}
        confirmLabel={STATEMENT_DETAILS_MESSAGES.deleteConfirm}
        cancelLabel={STATEMENT_DETAILS_MESSAGES.cancel}
        isConfirming={details.isDeleting}
      />
    </SafeAreaView>
  );
}
