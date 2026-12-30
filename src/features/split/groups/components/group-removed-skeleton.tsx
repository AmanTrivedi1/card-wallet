import { View } from "react-native";
import { Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { ScreenArea } from "@/components/ui/screen-area";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScreenFooter } from "@/components/ui/screen-footer";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ActivityRowsSkeleton } from "./activity-rows-skeleton";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type GroupRemovedSkeletonProps = { name: string };

export function GroupRemovedSkeleton({ name }: GroupRemovedSkeletonProps) {
  return (
    <ScreenArea>
      <View className="flex-1 px-screen pt-screen-top">
        <View className="gap-space-md">
          <ScreenHeader back="/split" title={messages.pastTitle} accent={messages.group} />
          <StatusBadge
            icon={Trash2}
            title={name + " "}
            accent={messages.deleted}
            message={messages.restoreHint}
          />
          <FieldLabel label={messages.history} />
        </View>
        <View className="pt-space-sm">
          <ActivityRowsSkeleton />
        </View>
      </View>
      <ScreenFooter>
        <Button title={messages.restore} disabled />
      </ScreenFooter>
    </ScreenArea>
  );
}
