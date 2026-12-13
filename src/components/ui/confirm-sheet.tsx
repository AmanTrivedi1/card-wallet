import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { COLORS } from "@/lib/theme";

export type ConfirmSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  icon: LucideIcon;
  /** Display heading; may contain an accent <Text>, e.g. "log out of <accent>card wallet</accent>?". */
  title: ReactNode;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Shows a spinner on the confirm button while the action runs. */
  isConfirming?: boolean;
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
}: ConfirmSheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      <View className="items-center">
        <View className="size-18 items-center justify-center rounded-full border border-destructive/40 bg-destructive/10">
          <Icon color={COLORS.destructive} size={26} strokeWidth={1.8} />
        </View>
        <Text className="mt-5 text-center font-display text-display-sm tracking-display text-foreground">
          {title}
        </Text>
        <Text className="mt-3 text-center font-body text-md text-muted-foreground">{message}</Text>
      </View>

      <View className="mt-7 gap-3">
        <Button variant="danger" title={confirmLabel} loading={isConfirming} onPress={onConfirm} />
        <Button variant="secondary" title={cancelLabel} disabled={isConfirming} onPress={onClose} />
      </View>
    </BottomSheet>
  );
}
