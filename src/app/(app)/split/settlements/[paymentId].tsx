import { useLocalSearchParams } from "expo-router";
import { z } from "zod";
import { StatusScreen } from "@/components/ui/status-screen";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { PaymentDetails } from "@/features/split/settlements/components/payment-details";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export default function PaymentScreen() {
  const user = useSplitUser();
  const params = useLocalSearchParams();
  const id = z.uuid().safeParse(params.paymentId);
  if (!user) return null;
  if (!id.success)
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      />
    );
  return <PaymentDetails key={user.id + id.data} paymentId={id.data} userId={user.id} />;
}
