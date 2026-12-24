import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export function GroupFormSkeleton() {
  return (
    <FormScreen contentClassName="gap-space-md" action={{ title: messages.save }}>
      <ScreenHeader back="/split" title={messages.edit} accent={messages.group} />
      <SkeletonGroup className="gap-space-md">
        <FieldSkeleton label={messages.name} />
        <View className="gap-space-xs">
          <FieldLabel label={messages.type} />
          <Skeleton className="h-button rounded-xl" />
        </View>
        <Skeleton className="min-h-36 rounded-xl" />
      </SkeletonGroup>
    </FormScreen>
  );
}
