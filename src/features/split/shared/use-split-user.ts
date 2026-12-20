import { useAuth } from "@/features/auth/hooks/use-auth";
import { useVault } from "@/features/vault/hooks/use-vault";

export function useSplitUser() {
  const { user } = useAuth();
  const { status } = useVault();
  return status === "unlocked" ? user : null;
}
