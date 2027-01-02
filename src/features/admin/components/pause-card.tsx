import { View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Check, Pause } from "lucide-react-native";
import { SettingsRow } from "@/components/ui/settings-row";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { usePauseSwitch } from "@/features/admin/hooks/use-pause-switch";
import { ADMIN_MESSAGES as messages, PAUSE_MESSAGES } from "@/features/admin/admin.messages";

export type PauseCardProps = { isPaused: boolean };

export function PauseCard({ isPaused }: PauseCardProps) {
  const { colors } = useTheme();
  const actions = usePauseSwitch();
  const copy = PAUSE_MESSAGES[actions.action];
  const StatusIcon = isPaused ? Pause : Check;
  return (
    <>
      <Card variant="flush">
        <SettingsRow
          picture={
            <View className="size-touch items-center justify-center rounded-md bg-raised">
              <StatusIcon color={isPaused ? colors.warning : colors.success} size={ICON_SIZE.xl} />
            </View>
          }
          tone={isPaused ? "warning" : undefined}
          label={isPaused ? messages.appPaused : messages.appRunning}
          description={isPaused ? messages.turnOnApp : messages.turnOffApp}
          isOn={!isPaused}
          onPress={() => actions.ask(isPaused ? "resumed" : "paused")}
        />
      </Card>
      <ConfirmSheet
        tone="warning"
        icon={actions.action === "paused" ? Pause : Check}
        isOpen={actions.isOpen}
        onClose={actions.close}
        onConfirm={actions.confirm}
        title={copy.title}
        accent={messages.theApp}
        message={copy.message}
        confirmLabel={copy.confirm}
        cancelLabel={messages.cancelAction}
        isConfirming={actions.isConfirming}
        error={actions.error}
      />
    </>
  );
}
