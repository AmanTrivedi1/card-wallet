import { skipToken, useQuery } from "@tanstack/react-query";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { fetchSpending } from "@/features/split/spending/services/spending.service";

export function useSpending() {
  const userId = useSplitUser()?.id;
  return useQuery({
    queryKey: ["split", userId, "spending"],
    queryFn: userId ? ({ signal }) => fetchSpending(userId, signal) : skipToken,
    staleTime: 0,
  });
}
