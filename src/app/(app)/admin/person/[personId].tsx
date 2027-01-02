import { z } from "zod";
import { Screen } from "@/components/ui/screen";
import { router, useLocalSearchParams } from "expo-router";
import { usePerson } from "@/features/admin/hooks/use-admin";
import { StatusScreen } from "@/components/ui/status-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { splitTitle } from "@/features/split/shared/split-title";
import { PersonDetails } from "@/features/admin/components/person-details";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";
import { ScreenHeaderSkeleton } from "@/components/ui/screen-header-skeleton";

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
    <Screen contentClassName="gap-space-md" onRefresh={refetch}>
      {person ? (
        <ScreenHeader back="/admin/people" {...splitTitle(person.name)} />
      ) : (
        <ScreenHeaderSkeleton back="/admin/people" />
      )}
      <PersonDetails
        person={person ?? null}
        onMessage={() => router.navigate({ pathname: "/admin/message", params: { personId } })}
      />
    </Screen>
  );
}
