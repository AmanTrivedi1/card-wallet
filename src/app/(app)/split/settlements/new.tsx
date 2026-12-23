import { useLocalSearchParams } from "expo-router";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { targetSchema } from "@/features/split/settlements/settlements.schemas";
import { RecordPayment } from "@/features/split/settlements/components/record-payment";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export default function RecordPaymentScreen() {
  const user = useSplitUser();
  const params = targetSchema.safeParse(useLocalSearchParams());
  if (!user) return null;
  if (!params.success)
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      />
    );
  return <RecordPayment key={user.id + JSON.stringify(params.data)} target={params.data} />;
}
