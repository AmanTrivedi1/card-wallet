import { Input } from "./input";
import { View } from "react-native";
import { X } from "lucide-react-native";
import { IconButton } from "./icon-button";
import { useTheme } from "@/theme/use-theme";

export type SearchFieldProps = {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
};

export function SearchField({ placeholder, value, onChange, onClose }: SearchFieldProps) {
  const { colors } = useTheme();
  return (
    <View className="justify-center">
      <Input
        autoFocus={!value}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        className="pr-field-icon"
        maxLength={120}
        placeholder={placeholder}
        returnKeyType="search"
        value={value}
        onChangeText={onChange}
      />
      <IconButton
        icon={X}
        label="Close search"
        color={colors.mutedForeground}
        className="absolute right-space-3xs"
        onPress={onClose}
      />
    </View>
  );
}
