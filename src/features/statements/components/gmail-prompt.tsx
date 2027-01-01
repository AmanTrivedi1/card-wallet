import { Card } from "@/components/ui/card";
import { SettingsRow } from "@/components/ui/settings-row";
import { GMAIL_MESSAGES } from "@/features/statements/statements.messages";
import { useGmailConnection } from "@/features/statements/hooks/use-gmail";

export type GmailPromptProps = { className?: string };

export function GmailPrompt({ className }: GmailPromptProps) {
  const { connection, isLoading, openConnect } = useGmailConnection();
  if (isLoading || (connection && !connection.hasAccessEnded)) return null;

  return (
    <Card variant="flush" className={className}>
      <SettingsRow
        label={connection ? GMAIL_MESSAGES.reconnectTitle : GMAIL_MESSAGES.promptTitle}
        description={connection ? GMAIL_MESSAGES.reconnectBody : GMAIL_MESSAGES.promptBody}
        onPress={openConnect}
      />
    </Card>
  );
}
