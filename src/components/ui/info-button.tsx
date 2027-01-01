import { Text } from "react-native";
import { Info } from "lucide-react-native";
import { IconButton } from "./icon-button";
import { BottomSheet } from "./bottom-sheet";
import { useTheme } from "@/theme/use-theme";
import { useState, type PropsWithChildren } from "react";

export type InfoButtonProps = PropsWithChildren<{ title: string; message?: string }>;

export function InfoButton({ title, message, children }: InfoButtonProps) {
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <IconButton
        icon={Info}
        label="More information"
        color={colors.mutedForeground}
        className="items-end"
        onPress={() => setIsOpen(true)}
      />
      <BottomSheet isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <Text accessibilityRole="header" className="type-title text-foreground">
          {title}
        </Text>
        {message ? (
          <Text className="mt-space-xs type-body text-muted-foreground">{message}</Text>
        ) : null}
        {children}
      </BottomSheet>
    </>
  );
}
