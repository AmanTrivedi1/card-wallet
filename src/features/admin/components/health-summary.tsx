import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { AccentText } from "@/components/ui/accent-text";
import { HEALTH_MESSAGES as messages } from "@/features/admin/admin.messages";

const LOOKS = {
  fine: { dot: "bg-success", text: "text-success", status: messages.healthy },
  problem: { dot: "bg-warning", text: "text-warning", status: messages.needsLook },
  unreachable: { dot: "bg-destructive", text: "text-destructive", status: messages.notReachable },
} as const;

export type HealthSummaryProps = {
  look: keyof typeof LOOKS;
  title: string;
  accent: string;
  message: string;
};

export function HealthSummary({ look, title, accent, message }: HealthSummaryProps) {
  const { dot, text, status } = LOOKS[look];
  return (
    <Card variant="summary" className="gap-space-xs">
      <View className="flex-row items-center gap-space-xs">
        <View className={cn("size-2 rounded-full", dot)} />
        <Text className={cn("type-small-strong", text)}>{status}</Text>
      </View>
      <Text accessibilityRole="header" className="type-title text-foreground">
        {title}
        <AccentText>{accent}</AccentText>
      </Text>
      <Text className="type-caption text-muted-foreground">{message}</Text>
    </Card>
  );
}
