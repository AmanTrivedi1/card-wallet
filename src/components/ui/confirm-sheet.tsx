import { cn } from "@/utils/cn";
import { Button } from "./button";
import { Notice } from "./notice";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { AccentText } from "./accent-text";
import { useTheme } from "@/theme/use-theme";
import { BottomSheet } from "./bottom-sheet";
import type { LucideIcon } from "lucide-react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";

export type ConfirmSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  icon: LucideIcon;
  title: ReactNode;
  accent?: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  isDestructive?: boolean;
  isConfirming?: boolean;
  error?: string;
};

export function ConfirmSheet({
  isOpen,
  onClose,
  onConfirm,
  icon: Icon,
  title,
  accent,
  message,
  confirmLabel,
  cancelLabel,
  isDestructive = true,
  isConfirming = false,
  error,
}: ConfirmSheetProps) {
  const { colors } = useTheme();
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      <View className="items-center">
        <View
          className={cn(
            "size-18 items-center justify-center rounded-full border",
            isDestructive
              ? "border-destructive/40 bg-destructive/10"
              : "border-accent/40 bg-accent/10",
          )}
        >
          <Icon
            color={isDestructive ? colors.destructive : colors.accent}
            size={ICON_SIZE.badge}
            strokeWidth={ICON_STROKE.line}
          />
        </View>
        <Text
          accessibilityRole="header"
          className="mt-space-lg text-center type-title text-foreground"
        >
          {title}
          {accent ? (
            <>
              <AccentText>{accent}</AccentText>?
            </>
          ) : null}
        </Text>
        <Text className="mt-space-sm text-center type-body text-muted-foreground">{message}</Text>
      </View>

      <View className="mt-space-2xl gap-space-sm">
        {error ? <Notice message={error} /> : null}
        <Button
          variant={isDestructive ? "danger" : "primary"}
          title={confirmLabel}
          loading={isConfirming}
          onPress={onConfirm}
        />
        <Button variant="secondary" title={cancelLabel} disabled={isConfirming} onPress={onClose} />
      </View>
    </BottomSheet>
  );
}
