import { Link2, UserPlus } from "lucide-react-native";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { InviteSheet } from "./invite-sheet";

export type InviteButtonProps = { groupId?: string; className?: string };
export function InviteButton({ groupId, className }: InviteButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className={className}
        title={groupId ? messages.invite : messages.add}
        icon={groupId ? Link2 : UserPlus}
        onPress={() => setOpen(true)}
      />
      {open && <InviteSheet groupId={groupId} onClose={() => setOpen(false)} />}
    </>
  );
}
