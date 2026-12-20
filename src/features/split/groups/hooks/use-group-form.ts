import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import {
  groupFormSchema,
  type Group,
  type GroupFormValues,
  type GroupType,
} from "@/features/split/groups/groups.schemas";
import { saveGroup } from "@/features/split/groups/services/groups.service";
import { useVault } from "@/features/vault/hooks/use-vault";
import { splitGroupsKey } from "./use-groups";

const EMPTY_GROUP: GroupFormValues = { name: "", type: "trip", start: "", end: "" };

export function useGroupForm(group?: Group) {
  const { user } = useAuth();
  const { status } = useVault();
  const client = useQueryClient();
  const [original] = useState(group);
  const { control, setValue, clearErrors, handleSubmit, formState } = useForm<GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: original ?? EMPTY_GROUP,
  });
  const [name, type, start, end] = useWatch({ control, name: ["name", "type", "start", "end"] });
  const [error, setError] = useState<string>();
  const active = useRef<AbortController | null>(null);
  const previous = useRef<{ payload: string; id: string } | null>(null);
  const userId = status === "unlocked" ? user?.id : null;
  useEffect(
    () => () => {
      active.current?.abort();
    },
    [userId],
  );

  const changeType = (value: GroupType) => setValue("type", value, { shouldValidate: true });
  const clearDates = () => {
    setValue("start", "", { shouldDirty: true });
    setValue("end", "", { shouldDirty: true });
    clearErrors(["start", "end"]);
  };
  const save = async (values: GroupFormValues) => {
    if (active.current || !userId) return;
    const controller = new AbortController();
    active.current = controller;
    setError(undefined);
    try {
      const input = values.type === "trip" ? values : { ...values, start: "", end: "" };
      const payload = JSON.stringify(input);
      if (previous.current?.payload !== payload) previous.current = { payload, id: randomUUID() };
      const result = await saveGroup(
        userId,
        previous.current.id,
        input,
        original,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (!result.ok) {
        setError(messages[result.error]);
        return;
      }
      void client.invalidateQueries({ queryKey: splitGroupsKey(userId) });
      if (original && router.canGoBack()) router.back();
      else router.replace({ pathname: "/split/groups/[groupId]", params: { groupId: result.id } });
    } catch {
      if (!controller.signal.aborted) setError(messages.saveError);
    } finally {
      active.current = null;
    }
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
    error,
    saving: formState.isSubmitting,
  };
}
