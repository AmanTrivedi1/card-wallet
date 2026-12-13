import { useAuth } from "@/features/auth/providers/auth-provider";
import { getFirstName, getInitials } from "@/lib/format";

/** The signed-in user's display name, first name, initials and email. */
export function useUserIdentity() {
  const { user } = useAuth();
  const metadataName = user?.user_metadata?.full_name;
  const fullName = typeof metadataName === "string" ? metadataName.trim() : "";
  const email = user?.email ?? "";
  const emailName = email.split("@")[0] ?? "";

  return {
    fullName: fullName || emailName,
    firstName: getFirstName(fullName) || emailName,
    initials: getInitials(fullName) || email.charAt(0).toUpperCase(),
    email,
  };
}
