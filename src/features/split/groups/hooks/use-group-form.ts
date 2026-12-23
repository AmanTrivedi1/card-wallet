import { zodResolver } from "@hookform/resolvers/zod";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import {
  groupFormSchema,
  type Group,
  type GroupFormValues,
  type GroupType,
} from "@/features/split/groups/groups.schemas";
import { saveGroup } from "@/features/split/groups/services/groups.service";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useGroup } from "./use-groups";

const EMPTY_GROUP: GroupFormValues = { name: "", type: "trip", start: "", end: "" };

export function useGroupForm(group?: Group) {
  const [original] = useState(group);
  const { refetch } = useGroup(original?.id);
  const { run, failed } = useSplitAction(original && refetch);
  const { control, setValue, clearErrors, handleSubmit, formState } = useForm<GroupFormValues>({
    resolver: zodResolver(groupFormSchema),
    defaultValues: original ?? EMPTY_GROUP,
  });
  const [name, type, start, end] = useWatch({ control, name: ["name", "type", "start", "end"] });
  const [error, setError] = useState<string>();
  const previous = useRef<{ payload: string; id: string } | null>(null);

  const changeType = (value: GroupType) => setValue("type", value, { shouldValidate: true });
  const clearDates = () => {
    setValue("start", "", { shouldDirty: true });
    setValue("end", "", { shouldDirty: true });
    clearErrors(["start", "end"]);
  };
  const save = async (values: GroupFormValues) => {
    setError(undefined);
    const input = values.type === "trip" ? values : { ...values, start: "", end: "" };
    const payload = JSON.stringify(input);
    if (previous.current?.payload !== payload) previous.current = { payload, id: randomUUID() };
    const requestId = previous.current.id;
    const result = await run((userId, signal) =>
      saveGroup(userId, requestId, input, original, signal),
    );
    if (!result) return;
    if (!result.ok) return setError(messages[result.error]);
    if (original && router.canGoBack()) router.back();
    else router.replace({ pathname: "/split/groups/[groupId]", params: { groupId: result.id } });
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
    error: failed ? messages.saveError : error,
    saving: formState.isSubmitting,
  };
}
