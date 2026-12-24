import { Lock } from "lucide-react-native";
import { Card } from "@/components/ui/card";
import { PrivacyLine } from "./privacy-line";
import { Button } from "@/components/ui/button";
import { InfoButton } from "@/components/ui/info-button";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";
import { ExpenseRowsSkeleton } from "@/features/split/expenses/components/expense-rows-skeleton";

export function PurchaseCardsSkeleton() {
  return (
    <FormScreen sensitive contentClassName="gap-space-md">
      <ScreenHeader
        back="/split"
        title={messages.importTitle}
        accent={messages.purchase}
        action={<InfoButton title={messages.walletTitle} message={messages.walletHint} />}
      />
      <SkeletonGroup>
        <Card variant="list">
          <ExpenseRowsSkeleton hasArrow count={2} />
        </Card>
      </SkeletonGroup>
      <PrivacyLine icon={Lock} message={messages.onlyConfirmed} />
      <Button disabled variant="link" title={messages.manual} />
    </FormScreen>
  );
}
