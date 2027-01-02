import { z } from "zod";
import { useLocalSearchParams } from "expo-router";
import { usePerson } from "@/features/admin/hooks/use-admin";
import { StatusScreen } from "@/components/ui/status-screen";
import { MessageForm } from "@/features/admin/components/message-form";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";

const paramsSchema = z.object({ personId: z.uuid().nullable().catch(null) });

export default function AdminMessageScreen() {
  const { personId } = paramsSchema.parse(useLocalSearchParams());
  const { data: person, isLoading } = usePerson(personId);
  if (isLoading) return <StatusScreen loading message={messages.openingPerson} />;
  if (personId && !person)
    return (
      <StatusScreen
        message={messages.personMissing}
        action={{ label: messages.backToPeople, href: "/admin/people" }}
      />
    );
  return <MessageForm person={person ?? null} />;
}
