import { useSyncExternalStore } from "react";
import { currentInvite, observeInvite } from "@/features/split/invitations/utils/invite-link";
import { InvitationReview } from "./invitation-review";

export function InvitationHost() {
  const target = useSyncExternalStore(observeInvite, currentInvite, () => null);
  if (!target) return null;
  return <InvitationReview key={target.sequence} target={target} />;
}
