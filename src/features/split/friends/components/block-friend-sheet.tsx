import { router } from "expo-router";
import { Ban } from "lucide-react-native";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { useSetBlock } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";

export type BlockFriendSheetProps = {
  friend: { id: string; name: string };
  onClose: () => void;
};

export function BlockFriendSheet({ friend, onClose }: BlockFriendSheetProps) {
  const { save, busy, failed } = useSetBlock();
  async function block() {
    if (!(await save(friend.id, true))) return;
    onClose();
    router.dismissTo("/split");
  }
  return (
    <ConfirmSheet
      isOpen
      icon={Ban}
      title={messages.blockTitle(friend.name)}
      message={messages.blockHint}
      confirmLabel={messages.blockConfirm}
      cancelLabel={messages.cancel}
      isConfirming={busy}
      error={failed ? messages.failed : undefined}
      onConfirm={() => void block()}
      onClose={() => {
        if (!busy) onClose();
      }}
    />
  );
}
