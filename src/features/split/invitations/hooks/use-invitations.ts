import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  fetchConnections,
  fetchMembers,
} from "@/features/split/invitations/services/invitations.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export function useConnections() {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "connections"],
    queryFn: user ? ({ signal }) => fetchConnections(user.id, signal) : skipToken,
    staleTime: 0,
  });
}

export function useMembers(groupId?: string) {
  const user = useSplitUser();
  return useQuery({
    queryKey: ["split", user?.id, "members", groupId],
    queryFn: user && groupId ? ({ signal }) => fetchMembers(user.id, signal, groupId) : skipToken,
    staleTime: 0,
  });
}

// Keep invitation secrets out of the mutation cache and cancel on lock or account change.
export function useInviteAction() {
  const userId = useSplitUser()?.id;
  const client = useQueryClient();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), [userId]);
  async function run<T>(action: (userId: string, signal: AbortSignal) => Promise<T>) {
    if (!userId || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setFailed(false);
    try {
      const result = await action(userId, controller.signal);
      if (controller.signal.aborted) return;
      void client.invalidateQueries({ queryKey: ["split", userId] });
      return result;
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      active.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return { run, failed, busy };
}
