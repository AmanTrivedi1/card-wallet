import { IconButton } from "./icon-button";
import { useTheme } from "@/theme/use-theme";
import { SlidersHorizontal } from "lucide-react-native";

export type FilterButtonProps = {
  value?: string;
  isActive?: boolean;
  onPress?: () => void;
};

export function FilterButton({ value, isActive = false, onPress }: FilterButtonProps) {
  const { colors } = useTheme();
  return (
    <IconButton
      icon={SlidersHorizontal}
      label="Filters"
      variant="square"
      color={isActive ? colors.accent : undefined}
      accessibilityValue={{ text: value }}
      disabled={!onPress}
      onPress={onPress}
    />
  );
}
