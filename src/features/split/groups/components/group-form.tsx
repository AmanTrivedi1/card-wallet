import { IndianRupee } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { GROUP_TYPES } from "@/features/split/groups/groups.constants";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useGroupForm } from "@/features/split/groups/hooks/use-group-form";
import { useTheme } from "@/theme/use-theme";
import { GroupCover } from "./group-cover";
import { TripDateField } from "./trip-date-field";

export type GroupFormProps = { group?: Group };

export function GroupForm({ group }: GroupFormProps) {
  const { colors } = useTheme();
  const { control, type, name, start, end, clearDates, changeType, submit, saving, error } =
    useGroupForm(group);
  return (
    <FormScreen
      contentClassName="gap-6"
      action={{ title: group ? messages.save : messages.create, onPress: submit, loading: saving }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/split" />
        <Text
          accessibilityRole="header"
          className="flex-1 font-display text-display-sm tracking-display text-foreground"
        >
          {group ? messages.edit : messages.new}
          <Text className="font-display-italic text-accent">{messages.group}</Text>
        </Text>
      </View>
      <FormField control={control} name="name" label={messages.name}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.name}
            editable={!saving}
            placeholder={messages.placeholder}
            maxLength={60}
          />
        )}
      </FormField>
      <View className="gap-2" pointerEvents={saving ? "none" : "auto"}>
        <FieldLabel label={messages.type} />
        <SegmentedControl segments={GROUP_TYPES} value={type} onChange={changeType} />
      </View>
      <GroupCover type={type} name={name.trim()} />
      <View className="gap-4 rounded-xl border border-border bg-card p-4">
        {type === "trip" && (
          <View className="gap-3">
            <FieldLabel label={messages.tripDates} />
            <FormField control={control} name="start" label={messages.start}>
              {(input) => (
                <TripDateField
                  input={input}
                  label={messages.start}
                  maximum={end}
                  disabled={saving}
                />
              )}
            </FormField>
            <FormField control={control} name="end" label={messages.end}>
              {(input) => (
                <TripDateField
                  input={input}
                  label={messages.end}
                  minimum={start}
                  disabled={saving}
                />
              )}
            </FormField>
            {start || end ? (
              <Button
                variant="link"
                title={messages.clearDates}
                onPress={clearDates}
                disabled={saving}
              />
            ) : null}
          </View>
        )}
        <View className="flex-row items-center gap-3">
          <IndianRupee color={colors.accent} size={20} />
          <View className="flex-1">
            <Text className="font-body-semibold text-md text-foreground">{messages.rupee}</Text>
            <Text className="font-body text-sm text-muted-foreground">{messages.currency}</Text>
          </View>
        </View>
      </View>
    </FormScreen>
  );
}
