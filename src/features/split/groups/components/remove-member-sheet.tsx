import { UserMinus } from "lucide-react-native";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useRemoveMember } from "@/features/split/groups/hooks/use-group-action";

export type RemoveMemberSheetProps = {
  groupId: string;
  member: { id: string; name: string };
  onClose: () => void;
  onRemoved: () => void;
};
export function RemoveMemberSheet({ groupId, member, onClose, onRemoved }: RemoveMemberSheetProps) {
  const { remove, busy, error } = useRemoveMember(groupId, member.id);
  async function confirm() {
    if (await remove()) onRemoved();
  }
  return (
    <ConfirmSheet
      isOpen
      icon={UserMinus}
      title={messages.removeTitle(member.name)}
      message={messages.removeHint}
      confirmLabel={messages.remove}
      cancelLabel={messages.cancel}
      isConfirming={busy}
      error={error}
      onConfirm={() => void confirm()}
      onClose={() => {
        if (!busy) onClose();
      }}
    />
  );
}
