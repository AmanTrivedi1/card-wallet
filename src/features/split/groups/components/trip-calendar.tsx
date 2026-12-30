import { toIsoDate } from "@/utils/date";
import { useTheme } from "@/theme/use-theme";
import DatePicker from "@react-native-community/datetimepicker";
import { parseTripDate } from "@/features/split/groups/utils/trip-date";

export type TripCalendarProps = {
  value: string;
  minimum?: string;
  maximum?: string;
  onChange: (value: string) => void;
};

export function TripCalendar({ value, minimum, maximum, onChange }: TripCalendarProps) {
  const { colors, preference } = useTheme();
  return (
    <DatePicker
      mode="date"
      display="inline"
      value={parseTripDate(value) ?? new Date()}
      themeVariant={preference.mode}
      accentColor={colors.accent}
      minimumDate={parseTripDate(minimum)}
      maximumDate={parseTripDate(maximum)}
      onValueChange={(_, selected) => onChange(toIsoDate(selected))}
    />
  );
}
