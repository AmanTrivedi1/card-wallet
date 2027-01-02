import { z } from "zod";
import { View } from "react-native";
import { Screen } from "@/components/ui/screen";
import { MessageCircle } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";
import { router, useLocalSearchParams } from "expo-router";
import { usePerson } from "@/features/admin/hooks/use-admin";
import { StatusScreen } from "@/components/ui/status-screen";
import { PersonHeader } from "@/features/admin/components/person-header";
import { PersonDetails } from "@/features/admin/components/person-details";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";
import { PersonSkeleton } from "@/features/admin/components/person-skeleton";

const paramsSchema = z.object({ personId: z.uuid().nullable().catch(null) });

export default function AdminPersonScreen() {
  const { personId } = paramsSchema.parse(useLocalSearchParams());
  const { data: person, isLoadingError, isFetching, refetch } = usePerson(personId);
  if (isLoadingError || person === null || !personId)
    return (
      <StatusScreen
        message={isLoadingError ? messages.loadFailed : messages.personMissing}
        action={{ label: messages.backToPeople, href: "/admin/people" }}
        onRetry={isLoadingError ? () => void refetch() : undefined}
        isRetrying={isFetching}
      />
    );
  return (
    <View className="flex-1">
      <Screen contentClassName="gap-space-xl" onRefresh={refetch}>
        <PersonHeader person={person} />
        {person ? <PersonDetails person={person} /> : <PersonSkeleton />}
      </Screen>
      {person?.hasNotifications ? (
        <IconButton
          icon={MessageCircle}
          label={messages.sendRow}
          variant="primary"
          className="absolute right-screen bottom-screen shadow-md"
          onPress={() => router.navigate({ pathname: "/admin/message", params: { personId } })}
        />
      ) : null}
    </View>
  );
}
