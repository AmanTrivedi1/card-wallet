import { useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Input } from "@/components/ui/input";
import { formatDayMonth } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import DatePicker from "@react-native-community/datetimepicker";
import type { FormFieldInputProps } from "@/components/ui/form-field";
import { Keyboard, Platform, Pressable, Text, View } from "react-native";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import {
  initialTripDate,
  parseTripDate,
  toTripDate,
} from "@/features/split/groups/utils/trip-date";

export type TripDateFieldProps = {
  input: FormFieldInputProps;
  label: string;
  minimum?: string;
  maximum?: string;
  disabled: boolean;
};

export function TripDateField({ input, label, minimum, maximum, disabled }: TripDateFieldProps) {
  const { colors, preference } = useTheme();
  const [draft, setDraft] = useState<Date | null>(null);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <Input
        {...input}
        accessibilityLabel={label}
        editable={!disabled}
        placeholder={messages.datePlaceholder}
        maxLength={10}
      />
    );
  }

  const date = parseTripDate(input.value);
  const minimumDate = parseTripDate(minimum);
  const maximumDate = parseTripDate(maximum);
  const display = date ? formatDayMonth(date) + " " + date.getFullYear() : messages.selectDate;

  const open = () => {
    Keyboard.dismiss();
    setDraft(initialTripDate(date, minimumDate, maximumDate));
  };
  const close = () => setDraft(null);
  const confirm = (selected: Date) => {
    input.onChangeText(toTripDate(selected));
    input.onBlur();
    close();
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: display }}
        disabled={disabled}
        onPress={open}
        className="min-h-input flex-row items-center gap-space-sm rounded-md border border-border bg-card px-space-md py-space-sm active:opacity-70"
      >
        <CalendarDays color={colors.accent} size={ICON_SIZE.lg} />
        <Text className="flex-1 type-value text-foreground">{display}</Text>
      </Pressable>
      {draft && Platform.OS === "android" && (
        <DatePicker
          mode="date"
          display="calendar"
          value={draft}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onValueChange={(_, selected) => confirm(selected)}
          onDismiss={close}
          onError={() => {
            close();
            setFailed(true);
          }}
        />
      )}
      {draft && Platform.OS === "ios" && (
        <BottomSheet isOpen onClose={close}>
          <Text className="type-row-title text-foreground">{label}</Text>
          <DatePicker
            mode="date"
            display="inline"
            value={draft}
            themeVariant={preference.mode}
            accentColor={colors.accent}
            minimumDate={minimumDate}
            maximumDate={maximumDate}
            onValueChange={(_, selected) => setDraft(selected)}
          />
          <View className="flex-row gap-space-sm">
            <Button
              variant="secondary"
              className="flex-1"
              title={messages.cancel}
              onPress={close}
            />
            <Button className="flex-1" title={messages.done} onPress={() => confirm(draft)} />
          </View>
        </BottomSheet>
      )}
    </>
  );
}
