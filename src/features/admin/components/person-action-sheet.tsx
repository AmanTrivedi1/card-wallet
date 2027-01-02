import { View } from "react-native";
import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/ui/field-label";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { Lock, LockOpen, LogOut, Trash2 } from "lucide-react-native";
import type { usePersonActions } from "@/features/admin/hooks/use-person-actions";
import { ACTION_MESSAGES, ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";

const LOOKS = {
  blocked: { icon: Lock, tone: "warning" },
  unblocked: { icon: LockOpen, tone: "warning" },
  logged_out: { icon: LogOut, tone: "accent" },
  deleted: { icon: Trash2, tone: "danger" },
} as const;

export type PersonActionSheetProps = {
  name: string;
  actions: ReturnType<typeof usePersonActions>;
};

export function PersonActionSheet({ name, actions }: PersonActionSheetProps) {
  const { action } = actions;
  const copy = ACTION_MESSAGES[action];
  return (
    <ConfirmSheet
      {...LOOKS[action]}
      isOpen={actions.isOpen}
      onClose={actions.close}
      onConfirm={actions.confirm}
      title={copy.title}
      accent={name}
      message={copy.message}
      confirmLabel={copy.confirm}
      cancelLabel={messages.cancelAction}
      canConfirm={actions.canConfirm}
      isConfirming={actions.isConfirming}
      error={actions.error}
    >
      {action === "deleted" ? (
        <View className="gap-space-xs">
          <FieldLabel label={messages.typeName} />
          <Input
            accessibilityLabel={messages.typeName}
            autoCorrect={false}
            editable={!actions.isConfirming}
            placeholder={name}
            value={actions.typedName}
            onChangeText={actions.setTypedName}
          />
        </View>
      ) : null}
    </ConfirmSheet>
  );
}
