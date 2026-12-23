import { useSyncExternalStore } from "react";
import { InvitationReview } from "./invitation-review";
import { currentInvite, observeInvite } from "@/features/split/invitations/utils/invite-link";

export function InvitationHost() {
  const target = useSyncExternalStore(observeInvite, currentInvite, () => null);
  if (!target) return null;
  return <InvitationReview key={target.sequence} target={target} />;
}
