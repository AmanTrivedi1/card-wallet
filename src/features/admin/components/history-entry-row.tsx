import { ICON_SIZE } from "@/theme/icons";
import { formatTime } from "@/utils/date";
import { useTheme } from "@/theme/use-theme";
import { CompactRow } from "@/features/split/shared/compact-row";
import type { HistoryEntry } from "@/features/admin/admin.schemas";
import { Check, Lock, LogOut, Pause, Send, Trash2 } from "lucide-react-native";
import { ADMIN_MESSAGES, HISTORY_TITLES } from "@/features/admin/admin.messages";

const LOOKS = {
  message_sent: { icon: Send, color: "foreground" },
  blocked: { icon: Lock, color: "warning" },
  unblocked: { icon: Check, color: "success" },
  logged_out: { icon: LogOut, color: "foreground" },
  deleted: { icon: Trash2, color: "destructive" },
  paused: { icon: Pause, color: "warning" },
  resumed: { icon: Check, color: "success" },
} as const;

export type HistoryEntryRowProps = { entry: HistoryEntry };

export function HistoryEntryRow({ entry }: HistoryEntryRowProps) {
  const { colors } = useTheme();
  const { icon: Icon, color } = LOOKS[entry.action];
  const time = formatTime(new Date(entry.createdAt));
  return (
    <CompactRow
      hasDivider
      badge={<Icon color={colors[color]} size={ICON_SIZE.md} />}
      title={HISTORY_TITLES[entry.action](
        entry.personName ?? ADMIN_MESSAGES.deletedUser,
        entry.reached,
      )}
      detail={entry.title ? `${entry.title} · ${time}` : time}
    />
  );
}
