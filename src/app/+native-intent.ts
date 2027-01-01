import { parseInviteLink, showInvite } from "@/features/split/invitations/utils/invite-link";

export function redirectSystemPath({ path }: { path: string }) {
  if (/^cardwallet:\/\/expo-sharing(?:[/?#]|$)/i.test(path)) return null;
  if (!/^cardwallet:\/\/join(?:[/?#]|$)/i.test(path)) return path;
  showInvite({ token: parseInviteLink(path) ?? "" });
  return "/";
}
