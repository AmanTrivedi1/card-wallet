import { Bell } from "lucide-react-native";
import { Text, View } from "react-native";
import { CARD_BILLS_MESSAGES } from "@/features/cards/cards.messages";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type BillReminderNoteProps = {
  /** Days shared by every reminder, "mixed", or null when none is on. */
  reminderDays: number | "mixed" | null;
  className?: string;
};

/** Dashed note under the bills list saying when reminders go out. */
export function BillReminderNote({ reminderDays, className }: BillReminderNoteProps) {
  return (
    <View
      className={cn(
        "flex-row items-center gap-3 rounded-xl border border-dashed border-border-strong px-4 py-3.5",
        className,
      )}
    >
      <Bell color={COLORS.accent} size={20} strokeWidth={1.8} />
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
