import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Keyboard, Share } from "react-native";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { INVITE_PREFIX } from "@/features/split/invitations/utils/invite-link";
import { issueInvite } from "@/features/split/invitations/services/invitations.service";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import {
  inviteFormSchema,
  type InviteFormValues,
} from "@/features/split/invitations/invitations.schemas";

export function useIssueInvite(groupId?: string) {
  const user = useSplitUser();
  const { run, busy, failed } = useSplitAction();
  const { control, handleSubmit, setError } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { name: "", email: "" },
  });
  const previous = useRef<{ name: string; email: string; token: string } | null>(null);
  const [link, setLink] = useState("");
  const [shareFailed, setShareFailed] = useState(false);
  async function share(url: string) {
    setShareFailed(false);
    try {
      await Share.share({ message: messages.shareText + "\n" + url });
    } catch {
      setShareFailed(true);
    }
  }
  async function send(values: InviteFormValues) {
    if (user?.email?.toLowerCase() === values.email.toLowerCase()) {
      setError("email", { message: messages.self });
      return;
    }
    Keyboard.dismiss();
    if (previous.current?.email !== values.email || previous.current.name !== values.name) {
      previous.current = { ...values, token: (randomUUID() + randomUUID()).replaceAll("-", "") };
    }
    const token = previous.current.token;
    const id = await run((actor, signal) => issueInvite(actor, signal, values, token, groupId));
    if (id === null) {
      setError("email", { message: messages.pendingInvite });
      return;
    }
    if (!id) return;
    const url = INVITE_PREFIX + token;
    setLink(url);
    await share(url);
  }
  return {
    control,
    busy,
    failed: failed || shareFailed,
    issued: Boolean(link),
    submit: () => (link ? share(link) : handleSubmit(send)()),
  };
}
