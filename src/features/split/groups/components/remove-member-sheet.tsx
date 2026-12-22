import { UserMinus } from "lucide-react-native";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useGroupAction } from "@/features/split/groups/hooks/use-group-action";
import { removeMember } from "@/features/split/groups/services/group-lifecycle.service";

export type RemoveMemberSheetProps = {
  groupId: string;
  member: { id: string; name: string };
  onClose: () => void;
  onRemoved: () => void;
};
export function RemoveMemberSheet({ groupId, member, onClose, onRemoved }: RemoveMemberSheetProps) {
  const { submit, busy, error } = useGroupAction();
  async function remove() {
    const isRemoved = await submit((userId, signal) =>
      removeMember(userId, groupId, member.id, signal),
    );
    if (isRemoved) onRemoved();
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
      onConfirm={() => void remove()}
      onClose={() => {
        if (!busy) onClose();
      }}
    />
  );
}
