import { Text } from "react-native";
import { Lock } from "lucide-react-native";
import { Card } from "@/components/ui/card";
import { PrivacyLine } from "./privacy-line";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";
import { ExpenseRowsSkeleton } from "@/features/split/expenses/components/expense-rows-skeleton";

export function PurchaseCardsSkeleton() {
  return (
    <FormScreen sensitive contentClassName="gap-space-md">
      <ScreenHeader back="/split" title={messages.importTitle} accent={messages.purchase} />
      <Card>
        <Text className="type-title text-foreground">{messages.walletTitle}</Text>
        <Text className="mt-space-2xs type-description text-muted-foreground">
          {messages.walletHint}
        </Text>
      </Card>
      <SkeletonGroup>
        <Card variant="list">
          <ExpenseRowsSkeleton />
        </Card>
      </SkeletonGroup>
      <PrivacyLine icon={Lock} message={messages.onlyConfirmed} />
    </FormScreen>
  );
}
