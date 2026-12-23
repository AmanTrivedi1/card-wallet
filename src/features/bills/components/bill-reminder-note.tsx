import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Bell } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";

export type BillReminderNoteProps = {
  reminderDays: number | "mixed" | null;
  className?: string;
};

export function BillReminderNote({ reminderDays, className }: BillReminderNoteProps) {
  const { colors } = useTheme();
  return (
    <View
      className={cn(
        "flex-row items-center gap-space-sm rounded-xl border border-dashed border-border-strong px-space-md py-space-md",
        className,
      )}
    >
      <Bell color={colors.accent} size={20} strokeWidth={1.8} />
      <Text className="min-w-0 flex-1 font-body text-sm text-muted-foreground">
        {typeof reminderDays === "number" ? (
          <>
            {CARD_BILLS_MESSAGES.reminderStart}
            <Text className="text-foreground">
              {CARD_BILLS_MESSAGES.reminderDays(reminderDays)}
            </Text>
            {CARD_BILLS_MESSAGES.reminderEnd}
          </>
        ) : reminderDays === "mixed" ? (
          CARD_BILLS_MESSAGES.reminderMixed
        ) : (
          CARD_BILLS_MESSAGES.reminderNone
        )}
      </Text>
    </View>
  );
}
