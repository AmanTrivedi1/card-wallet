import { useState } from "react";
import { View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { HealthSheet } from "./health-sheet";
import { useTheme } from "@/theme/use-theme";
import { Check, CircleAlert } from "lucide-react-native";
import { SettingsRow } from "@/components/ui/settings-row";
import { HEALTH_CHECKS } from "@/features/admin/admin.messages";
import type { HealthCheck } from "@/features/admin/utils/health";

export type HealthChecksProps = { checks: HealthCheck[] };

export function HealthChecks({ checks }: HealthChecksProps) {
  const { colors } = useTheme();
  const [opened, setOpened] = useState<HealthCheck>();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Card variant="flush">
        {checks.map((check, index) => (
          <View key={check.id}>
            <SettingsRow
              hasDivider={index > 0}
              picture={
                check.isFine ? (
                  <Check color={colors.success} size={ICON_SIZE.lg} />
                ) : (
                  <CircleAlert color={colors.warning} size={ICON_SIZE.lg} />
                )
              }
              label={HEALTH_CHECKS[check.id].label}
              description={check.detail}
              descriptionTone={check.isFine ? undefined : "warning"}
              value={check.value}
              onPress={
                check.isFine
                  ? undefined
                  : () => {
                      setOpened(check);
                      setIsOpen(true);
                    }
              }
            />
            {check.fill === undefined ? null : (
              <View className="mx-space-lg mb-space-md h-1 overflow-hidden rounded-full bg-track">
                <View
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${check.fill * 100}%` }}
                />
              </View>
            )}
          </View>
        ))}
      </Card>
      {opened ? (
        <HealthSheet check={opened} isOpen={isOpen} onClose={() => setIsOpen(false)} />
      ) : null}
    </>
  );
}
