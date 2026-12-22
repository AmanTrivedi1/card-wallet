import { useLocalSearchParams } from "expo-router";
import { StatusScreen } from "@/components/ui/status-screen";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { PaymentHistory } from "@/features/split/settlements/components/payment-history";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import { scopeSchema } from "@/features/split/settlements/settlements.schemas";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export default function PaymentHistoryScreen() {
  const user = useSplitUser();
  const params = scopeSchema.safeParse(useLocalSearchParams());
  if (!user) return null;
  if (!params.success)
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      />
    );
  return <PaymentHistory key={user.id + JSON.stringify(params.data)} scope={params.data} />;
}
