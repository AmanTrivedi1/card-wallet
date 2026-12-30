import { useState } from "react";
import { Text, View } from "react-native";
import { TripCalendar } from "./trip-calendar";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react-native";
import { formatDayMonth, toIsoDate } from "@/utils/date";
import { AccentText } from "@/components/ui/accent-text";
import { FieldButton } from "@/components/ui/field-button";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { FormFieldInputProps } from "@/components/ui/form-field";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { initialTripDate, parseTripDate } from "@/features/split/groups/utils/trip-date";

export type TripDateFieldProps = {
  input: FormFieldInputProps;
  label: string;
  minimum?: string;
  maximum?: string;
  disabled: boolean;
};

export function TripDateField({ input, label, minimum, maximum, disabled }: TripDateFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const date = parseTripDate(input.value);
  const display = date ? formatDayMonth(date) + " " + date.getFullYear() : messages.selectDate;

  const open = () =>
    setDraft(toIsoDate(initialTripDate(date, parseTripDate(minimum), parseTripDate(maximum))));
  const close = () => setDraft(null);
  const confirm = (selected: string) => {
    input.onChangeText(selected);
    input.onBlur();
    close();
  };

  return (
    <>
      <FieldButton
        icon={CalendarDays}
        label={label}
        value={display}
        disabled={disabled}
        onPress={open}
      />
      {draft ? (
        <BottomSheet isOpen onClose={close}>
          <Text accessibilityRole="header" className="type-title text-foreground">
            {messages.dateTitleStart}
            <AccentText>{messages.dateTitleAccent}</AccentText>
          </Text>
          <View className="-mx-screen my-space-sm">
            <TripCalendar value={draft} minimum={minimum} maximum={maximum} onChange={setDraft} />
          </View>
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
      ) : null}
    </>
  );
}
