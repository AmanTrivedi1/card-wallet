import { skipToken, useQuery } from "@tanstack/react-query";
import { fetchRecurringBills } from "@/features/split/recurring/services/recurring.service";
import { useSplitUser } from "@/features/split/shared/use-split-user";

export function useRecurringBills() {
  const userId = useSplitUser()?.id;
  return useQuery({
    queryKey: ["split", userId, "recurring"],
    queryFn: userId ? ({ signal }) => fetchRecurringBills(userId, signal) : skipToken,
    staleTime: 0,
  });
}
