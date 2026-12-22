import { router } from "expo-router";
import { Ban } from "lucide-react-native";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { useInviteAction } from "@/features/split/invitations/hooks/use-invitations";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { setBlock } from "@/features/split/invitations/services/invitations.service";

export type BlockFriendSheetProps = {
  friend: { id: string; name: string };
  onClose: () => void;
};

export function BlockFriendSheet({ friend, onClose }: BlockFriendSheetProps) {
  const { busy, failed, run } = useInviteAction();
  async function block() {
    const isBlocked = await run(async (userId, signal) => {
      await setBlock(userId, signal, friend.id, true);
      return true;
    });
    if (!isBlocked) return;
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
