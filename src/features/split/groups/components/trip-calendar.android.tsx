import { useState } from "react";
import { useTheme } from "@/theme/use-theme";
import type { TripCalendarProps } from "./trip-calendar";
import { DateTimePicker, Host } from "@expo/ui/jetpack-compose";
import { parseTripDate } from "@/features/split/groups/utils/trip-date";

export function TripCalendar({ value, minimum, maximum, onChange }: TripCalendarProps) {
  const { colors, preference } = useTheme();
  const [initialDate] = useState(value);

  return (
    <Host matchContents={{ vertical: true }} colorScheme={preference.mode}>
      <DateTimePicker
        initialDate={initialDate}
        selectableDates={{ start: parseTripDate(minimum), end: parseTripDate(maximum) }}
        showTitle={false}
        showHeadline={false}
        showVariantToggle={false}
        elementColors={{
          containerColor: colors.card,
          dividerColor: colors.card,
          weekdayContentColor: colors.mutedForeground,
          subheadContentColor: colors.foreground,
          navigationContentColor: colors.foreground,
          dayContentColor: colors.foreground,
          disabledDayContentColor: colors.placeholder,
          selectedDayContentColor: colors.accentForeground,
          selectedDayContainerColor: colors.accent,
          todayContentColor: colors.accent,
          todayDateBorderColor: colors.accent,
          yearContentColor: colors.foreground,
          currentYearContentColor: colors.accent,
          selectedYearContentColor: colors.accentForeground,
          selectedYearContainerColor: colors.accent,
        }}
        onDateSelected={(date) => {
          if (date) onChange(date.toISOString().slice(0, 10));
        }}
      />
    </Host>
  );
}
