import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { lookupBin } from "@/features/cards/services/bin-lookup.service";
import { getBinPrefix } from "@/features/cards/utils/card-number";
import { useVault } from "@/features/vault/hooks/use-vault";

const MISS_RETRY_MS = 60_000;

function useDebouncedValue<T>(value: T, delay: number): T | undefined {
  const [debouncedValue, setDebouncedValue] = useState<T>();

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timeout);
  }, [delay, value]);

  return debouncedValue;
}

export function useBinLookup(cardNumber: string) {
  const { status } = useVault();
  const bin = getBinPrefix(cardNumber);
  const debouncedBin = useDebouncedValue(bin, 500);

  const { data, isFetching } = useQuery({
    queryKey: ["bin", debouncedBin],
    queryFn: () => (debouncedBin ? lookupBin(debouncedBin) : null),
    enabled: Boolean(bin) && bin === debouncedBin && status === "unlocked",
    // The provider also reports temporary outages as a miss. Retry once, then
    // allow a fresh lookup on the next visit instead of polling indefinitely.
    staleTime: ({ state }) => (state.data === null ? MISS_RETRY_MS : Infinity),
    refetchInterval: ({ state }) =>
      state.data === null && state.dataUpdateCount === 1 ? MISS_RETRY_MS : false,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 0,
  });

  return {
    binInfo: bin === debouncedBin ? (data ?? null) : null,
    isLookingUp: bin === debouncedBin && isFetching,
  };
}
