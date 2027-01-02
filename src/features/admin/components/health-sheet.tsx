import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { HealthCheck } from "@/features/admin/utils/health";
import { HEALTH_CHECKS, HEALTH_MESSAGES as messages } from "@/features/admin/admin.messages";

export type HealthSheetProps = { check: HealthCheck; isOpen: boolean; onClose: () => void };

export function HealthSheet({ check, isOpen, onClose }: HealthSheetProps) {
  const { label, meaning, whatToDo } = HEALTH_CHECKS[check.id];
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      <Text accessibilityRole="header" className="type-title text-foreground">
        {label}
      </Text>
      <Text className="mt-space-2xs type-body text-warning">{check.detail}</Text>
      <Text className="mt-space-sm type-body text-muted-foreground">{meaning}</Text>
      <View className="mt-space-lg gap-space-xs">
        <FieldLabel label={messages.whatToDo} />
        <Text className="type-body text-foreground">{whatToDo}</Text>
      </View>
      <Button className="mt-space-2xl" title={messages.close} onPress={onClose} />
    </BottomSheet>
  );
}
