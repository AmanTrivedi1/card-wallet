import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { GroupEvent } from "@/features/split/groups/groups.schemas";

type EventText = Pick<
  GroupEvent,
  "event_type" | "actor_id" | "actor_alias" | "subject_id" | "subject_alias"
>;

/** One sentence for an activity row, such as “You removed Neha”. */
export function describeEvent(event: EventText, userId?: string) {
  const action = messages.events[event.event_type];
  // A declined invitation never reveals who declined it.
  if (event.event_type === "declined") return action;
  // The server adds repeating expenses by itself.
  if (event.event_type === "bill_added") return action;
  const actor =
    event.actor_id && event.actor_id === userId
      ? messages.you
      : (event.actor_alias ?? messages.formerMember);
  if (event.event_type !== "member_removed") return actor + " " + action;
  const isSelf = !!event.subject_id && event.subject_id === userId;
  const subject = isSelf ? messages.youObject : (event.subject_alias ?? messages.formerMember);
  return [actor, action, subject].join(" ");
}
