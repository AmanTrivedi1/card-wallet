import { useState } from "react";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type {
  GroupRejection,
  GroupResult,
} from "@/features/split/groups/services/group-lifecycle.service";
import { useSplitAction } from "@/features/split/shared/use-split-action";

export function useGroupAction() {
  const { run, busy, failed } = useSplitAction();
  const [rejection, setRejection] = useState<GroupRejection | null>(null);

  async function submit(action: (userId: string, signal: AbortSignal) => Promise<GroupResult>) {
    setRejection(null);
    const result = await run(action);
    if (!result) return false;
    if (!result.ok) setRejection(result.error);
    return result.ok;
  }

  return {
    submit,
    busy,
    error: failed ? messages.saveError : rejection ? messages.rejections[rejection] : undefined,
  };
}
