import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { BottomSheet } from "./bottom-sheet";
import { Button } from "./button";
import { Notice } from "./notice";

export type ConfirmSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  icon: LucideIcon;
  title: ReactNode;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  isConfirming?: boolean;
  /** Shown above the buttons when the action failed and can be tried again. */
  error?: string;
};

/**
 * Confirmation for a final or destructive action (design 13): icon, heading,
 * message, a red confirm button and a cancel button, in a bottom sheet.
 */
export function ConfirmSheet({
  isOpen,
  onClose,
  onConfirm,
  icon: Icon,
  title,
  message,
  confirmLabel,
  cancelLabel,
  isConfirming = false,
  error,
}: ConfirmSheetProps) {
  const { colors } = useTheme();
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      <View className="items-center">
        <View className="size-18 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10">
          <Icon color={colors.destructive} size={26} strokeWidth={1.8} />
        </View>
        <Text className="mt-5 text-center font-display text-display-sm tracking-display text-foreground">
          {title}
        </Text>
        <Text className="mt-3 text-center font-body text-md text-muted-foreground">{message}</Text>
      </View>

      <View className="mt-7 gap-3">
        {error ? <Notice message={error} /> : null}
        <Button variant="danger" title={confirmLabel} loading={isConfirming} onPress={onConfirm} />
        <Button variant="secondary" title={cancelLabel} disabled={isConfirming} onPress={onClose} />
      </View>
    </BottomSheet>
  );
}
