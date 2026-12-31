import { toast } from "@/lib/toast";
import { useGroup } from "./use-groups";
import { randomUUID } from "expo-crypto";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { router, usePreventRemove } from "expo-router";
import type { Rejection } from "@/features/split/shared/rejection";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { saveGroup } from "@/features/split/groups/services/groups.service";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import { useLeaveConfirmation } from "@/features/split/shared/use-leave-confirmation";
import {
  groupFormSchema,
  type Group,
  type GroupFormValues,
  type GroupType,
} from "@/features/split/groups/groups.schemas";

const EMPTY_GROUP: GroupFormValues = { name: "", type: "trip", start: "", end: "" };

const SAVE_REJECTIONS: Record<Rejection, string> = {
  ...messages.rejections,
  changed: messages.conflict,
  invalid: messages.invalid,
};

export function useGroupForm(group?: Group) {
  const [original] = useState(group);
  const { refetch } = useGroup(original?.id);
  const { run, busy: saving, failed: uncertain } = useSplitAction(original && refetch);
  const { control, setValue, clearErrors, handleSubmit } = useForm<GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: original ?? EMPTY_GROUP,
  });
  const [name, type, start, end] = useWatch({ control, name: ["name", "type", "start", "end"] });
  const [error, setError] = useState<string>();
  const { isLeaving, askToLeave, leaveSheet } = useLeaveConfirmation();
  const attempt = useRef<{ requestId: string; input: GroupFormValues } | null>(null);
  const isLocked = saving || uncertain;

  const allowLeaving = usePreventRemove(!isLeaving && isLocked, (attempt) => {
    if (saving) return;
    askToLeave(attempt);
  });

  const changeType = (value: GroupType) => setValue("type", value, { shouldValidate: true });
  const clearDates = () => {
    setValue("start", "", { shouldDirty: true });
    setValue("end", "", { shouldDirty: true });
    clearErrors(["start", "end"]);
  };
  const save = async (values: GroupFormValues) => {
    setError(undefined);
    const input = values.type === "trip" ? values : { ...values, start: "", end: "" };
    const pending = (attempt.current ??= { requestId: randomUUID(), input });
    const result = await run((userId, signal) =>
      saveGroup(userId, pending.requestId, pending.input, original, signal),
    );
    if (!result) return;
    attempt.current = null;
    if (!result.ok) return setError(SAVE_REJECTIONS[result.error]);
    allowLeaving();
    if (original && router.canGoBack()) router.back();
    else router.replace({ pathname: "/split/groups/[groupId]", params: { groupId: result.id } });
    if (original) toast.add({ title: messages.savedToast.edited });
  };
  const submit = () => handleSubmit(save)();
  return {
    control,
    name,
    type,
    start,
    end,
    clearDates,
    changeType,
    submit,
    error: uncertain ? messages.saveError : error,
    saving,
    uncertain,
    isLocked,
    leaveSheet,
  };
}
