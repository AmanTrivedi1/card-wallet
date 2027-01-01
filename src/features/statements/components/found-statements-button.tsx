import { Mail } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";
import { useGmailConnection } from "@/features/statements/hooks/use-gmail";
import { GMAIL_MESSAGES } from "@/features/statements/statements.messages";

export function FoundStatementsButton() {
  const { connection, openSettings } = useGmailConnection();
  if (!connection?.found.length) return null;

  return (
    <IconButton
      icon={Mail}
      label={GMAIL_MESSAGES.found(connection.found.length)}
      variant="outline"
      count={connection.found.length}
      onPress={openSettings}
    />
  );
}
