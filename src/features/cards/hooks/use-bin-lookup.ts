import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { lookupBin } from "@/features/cards/services/bin-lookup.service";
import { getBinPrefix } from "@/features/cards/utils/card-number";
import { useVault } from "@/features/vault/providers/vault-provider";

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
    enabled: Boolean(debouncedBin) && status === "unlocked",
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 0,
  });

  return { binInfo: bin === debouncedBin ? (data ?? null) : null, isLookingUp: isFetching };
}
