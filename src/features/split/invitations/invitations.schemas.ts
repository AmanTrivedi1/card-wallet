import { z } from "zod";
import { groupType } from "@/features/split/groups/groups.schemas";
import { INVITE_MESSAGES as messages } from "./invitations.messages";

export const inviteFormSchema = z.object({
  name: z.string().trim().min(1, messages.invalidName).max(60, messages.invalidName),
  email: z.string().trim().max(254, messages.invalidEmail).pipe(z.email(messages.invalidEmail)),
});
export type InviteFormValues = z.infer<typeof inviteFormSchema>;
const person = z.object({ id: z.uuid(), name: z.string() });
const invitation = person.extend({
  group_name: z.string().nullable(),
  expires_at: z.iso.datetime({ offset: true }),
});
export const connectionsSchema = z.object({
  incoming: invitation.array(),
  outgoing: invitation.array(),
  friends: person.extend({ ledger_id: z.uuid() }).array(),
  blocked: person.array(),
});
export type Connections = z.infer<typeof connectionsSchema>;
export const membersSchema = z.array(
  z.object({
    user_id: z.uuid(),
    display_alias: z.string(),
    joined_at: z.iso.datetime({ offset: true }),
    status: z.enum(["active", "left"]),
  }),
);
export type GroupMember = z.infer<typeof membersSchema>[number];
export const responseSchema = z.union([
  z.object({
    status: z.literal("pending"),
    inviter: z.string(),
    identity: z.string(),
    group_name: z.string().nullable(),
    group_type: groupType.nullable(),
  }),
  z.object({
    status: z.enum([
      "accepted",
      "declined",
      "blocked",
      "wrong_recipient",
      "revoked",
      "expired",
      "invalid",
      "already_joined",
    ]),
    group_id: z.uuid().nullish(),
  }),
]);
export type InviteResponse = z.infer<typeof responseSchema>;
export type InviteTarget = { id: string } | { token: string };
export type InviteAction = "review" | "accept" | "decline" | "block";
