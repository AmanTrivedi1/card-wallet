import { Text, View } from "react-native";
import { getInitials } from "@/utils/format";
import { Skeleton } from "@/components/ui/skeleton";
import { BackButton } from "@/components/ui/back-button";
import { ScreenTitle } from "@/components/ui/screen-title";
import { splitTitle } from "@/features/split/shared/split-title";
import type { AdminPerson } from "@/features/admin/admin.schemas";

export type PersonHeaderProps = { person?: Pick<AdminPerson, "name" | "email"> };

export function PersonHeader({ person }: PersonHeaderProps) {
  return (
    <View>
      <BackButton fallback="/admin/people" />
      <View className="items-center gap-space-2xs">
        <View className="mb-space-sm size-24 items-center justify-center rounded-full border border-border-strong bg-raised">
          {person ? (
            <Text className="type-title text-foreground">{getInitials(person.name)}</Text>
          ) : null}
        </View>
        {person ? (
          <>
            <ScreenTitle {...splitTitle(person.name)} />
            <Text className="type-description text-muted-foreground">{person.email}</Text>
          </>
        ) : (
          <>
            <Skeleton text="type-title" className="w-1/2" />
            <Skeleton text="type-description" className="w-2/3" />
          </>
        )}
      </View>
    </View>
  );
}
