import { env } from "@/lib/env";
import { useAuth } from "@/features/auth/hooks/use-auth";

const PICTURES_URL = `${env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/authenticated/card-pictures`;

export function useCardPicture(designId: string, isSmall: boolean) {
  const { session } = useAuth();
  if (!session) return undefined;

  const path = isSmall ? designId.replace("/", "/small/") : designId;
  return {
    uri: `${PICTURES_URL}/${path}.webp`,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    },
  };
}
