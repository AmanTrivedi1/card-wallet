import { useState } from "react";
import { toast } from "@/lib/toast";
import { router } from "expo-router";
import { useConfirmedAction } from "./use-confirmed-action";
import type { AdminPerson } from "@/features/admin/admin.schemas";
import { ACTION_MESSAGES } from "@/features/admin/admin.messages";
import { managePerson, type PersonAction } from "@/features/admin/services/admin.service";

const normalize = (name: string) => name.trim().toLowerCase();

export function usePersonActions({ id, name }: Pick<AdminPerson, "id" | "name">) {
  const actions = useConfirmedAction<PersonAction>({
    first: "blocked",
    run: (userId, requestId, action) => managePerson(userId, requestId, id, action),
    onDone: (action) => {
      if (action === "deleted") router.back();
      toast.add({ title: ACTION_MESSAGES[action].done(name) });
    },
  });
  const [typedName, setTypedName] = useState("");

  return {
    ...actions,
    ask: (next: PersonAction) => {
      setTypedName("");
      actions.ask(next);
    },
    typedName,
    setTypedName,
    canConfirm: actions.action !== "deleted" || normalize(typedName) === normalize(name),
  };
}
