import { entryTitle } from "@/features/split/expenses/utils/payments";
import type { GroupEvent } from "@/features/split/groups/groups.schemas";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

type EventText = Pick<
  GroupEvent,
  "event_type" | "actor_id" | "actor_alias" | "subject_id" | "subject_alias" | "split_expenses"
>;

function describeAction({ event_type: type, split_expenses: expense }: EventText) {
  if (!expense || !(type in messages.namedEvents)) return messages.events[type];
  const name = type === "refund_added" ? expense.title : entryTitle(expense.type, expense.title);
  return messages.namedEvents[type as keyof typeof messages.namedEvents](name);
}

export function describeEvent(event: EventText, userId?: string) {
  const action = describeAction(event);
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
