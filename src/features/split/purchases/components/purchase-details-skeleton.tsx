import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export function PurchaseDetailsSkeleton() {
  return (
    <FormScreen
      sensitive
      action={{ title: messages.splitAction, disabled: true, onPress: () => undefined }}
    >
      <ScreenHeader back="/split" title={messages.card} accent={messages.purchase} />
      <SkeletonGroup className="gap-space-md pt-space-md">
        <Card>
          <Skeleton text="type-label" className="w-1/2" />
          <Skeleton text="type-amount" className="mt-space-2xs w-1/2" />
          <Skeleton text="type-description" className="w-2/5" />
        </Card>
        <FieldLabel label={messages.shareTitle} />
        <Card variant="list">
          {[messages.description, messages.amount, messages.date, messages.category].map(
            (label) => (
              <View
                key={label}
                className="min-h-touch flex-row items-center justify-between gap-space-md border-b border-border py-space-sm"
              >
                <Text className="type-row-title text-foreground">{label}</Text>
                <Skeleton text="type-body" className="w-1/3" />
              </View>
            ),
          )}
        </Card>
      </SkeletonGroup>
    </FormScreen>
  );
}
