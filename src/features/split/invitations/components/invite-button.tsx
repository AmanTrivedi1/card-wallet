import { useState } from "react";
import { InviteSheet } from "./invite-sheet";
import { Link2, UserPlus } from "lucide-react-native";
import { Button, type ButtonProps } from "@/components/ui/button";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";

export type InviteButtonProps = { groupId?: string } & Pick<ButtonProps, "className">;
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
