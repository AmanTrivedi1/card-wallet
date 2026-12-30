import { View } from "react-native";
import { GroupCover } from "./group-cover";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { TripDateField } from "./trip-date-field";
import { FormField } from "@/components/ui/form-field";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { LeaveSheet } from "@/features/split/shared/leave-sheet";
import type { Group } from "@/features/split/groups/groups.schemas";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { GROUP_TYPES } from "@/features/split/groups/groups.constants";
import { useGroupForm } from "@/features/split/groups/hooks/use-group-form";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

export type GroupFormProps = { group?: Group };

export function GroupForm({ group }: GroupFormProps) {
  const { control, type, name, start, end, clearDates, changeType, submit, ...state } =
    useGroupForm(group);
  const { saving, uncertain, isLocked, error, leaveSheet } = state;
  const saveTitle = group ? messages.save : messages.create;
  return (
    <FormScreen
      contentClassName="gap-space-md"
      action={{
        title: uncertain ? messages.retry : saveTitle,
        onPress: submit,
        loading: saving,
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader
        back="/split"
        title={group ? messages.edit : messages.new}
        accent={messages.group}
      />
      <FormField control={control} name="name" label={messages.name}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.name}
            editable={!isLocked}
            placeholder={messages.placeholder}
            maxLength={60}
          />
        )}
      </FormField>
      <View className="gap-space-xs" pointerEvents={isLocked ? "none" : "auto"}>
        <FieldLabel label={messages.type} />
        <SegmentedControl segments={GROUP_TYPES} value={type} onChange={changeType} />
      </View>
      <GroupCover type={type} name={name.trim()} />
      {type === "trip" && (
        <Card className="gap-space-sm">
          <FieldLabel label={messages.tripDates} />
          <FormField control={control} name="start" label={messages.start}>
            {(input) => (
              <TripDateField
                input={input}
                label={messages.start}
                maximum={end}
                disabled={isLocked}
              />
            )}
          </FormField>
          <FormField control={control} name="end" label={messages.end}>
            {(input) => (
              <TripDateField
                input={input}
                label={messages.end}
                minimum={start}
                disabled={isLocked}
              />
            )}
          </FormField>
          {start || end ? (
            <Button
              variant="link"
              title={messages.clearDates}
              onPress={clearDates}
              disabled={isLocked}
            />
          ) : null}
        </Card>
      )}
      <LeaveSheet sheet={leaveSheet} message={messages.uncertainHint} />
    </FormScreen>
  );
}
