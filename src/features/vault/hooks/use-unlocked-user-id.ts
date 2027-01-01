import { useVault } from "./use-vault";
import { useAuth } from "@/features/auth/hooks/use-auth";

/** Private data is read only for a signed-in user whose vault is unlocked. */
export function useUnlockedUserId() {
  const { user } = useAuth();
  const { status } = useVault();
  return status === "unlocked" && user ? user.id : null;
}
