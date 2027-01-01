import { cn } from "@/utils/cn";
import { X } from "lucide-react-native";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { formatDayMonth } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { IconButton } from "@/components/ui/icon-button";
import { useFoundStatements } from "@/features/statements/hooks/use-gmail";
import { GMAIL_MESSAGES as messages } from "@/features/statements/statements.messages";
import { bankInitials, statementCardName } from "@/features/statements/utils/statement-email";

export function FoundStatements() {
  const { colors } = useTheme();
  const { found, add, hide } = useFoundStatements();
  if (!found.length) return null;

  return (
    <View className="gap-space-xs">
      <FieldLabel label={messages.found(found.length)} />
      <Card variant="list">
        {found.map((email, index) => (
          <View
            key={email.id}
            className={cn(
              "min-h-row flex-row items-center gap-space-xs py-space-sm",
              index > 0 && "border-t border-border",
            )}
          >
            <View className="size-10 items-center justify-center rounded-lg bg-raised">
              <Text className="type-small-strong text-foreground">
                {bankInitials(statementCardName(email.subject))}
              </Text>
            </View>
            <View className="min-w-0 flex-1 gap-space-3xs">
              <Text className="type-row-title text-foreground">
                {statementCardName(email.subject)}
              </Text>
              <Text className="type-caption text-muted-foreground">
                {messages.arrived(formatDayMonth(new Date(email.receivedAtMs)))}
              </Text>
            </View>
            <Button
              variant="secondary"
              title={messages.add}
              accessibilityLabel={`${messages.add} ${email.subject}`}
              onPress={() => add(email)}
            />
            <IconButton
              icon={X}
              label={`${messages.hide} ${email.subject}`}
              color={colors.mutedForeground}
              onPress={() => hide(email)}
            />
          </View>
        ))}
      </Card>
    </View>
  );
}
