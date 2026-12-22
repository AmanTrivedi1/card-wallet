import { useLocalSearchParams } from "expo-router";
import { StatusScreen } from "@/components/ui/status-screen";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { SettlementList } from "@/features/split/settlements/components/settlement-list";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import { scopeSchema } from "@/features/split/settlements/settlements.schemas";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export default function SettlementListScreen() {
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
  return <SettlementList key={user.id + JSON.stringify(params.data)} scope={params.data} />;
}
