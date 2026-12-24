import { cn } from "@/utils/cn";
import { IconButton } from "./icon-button";
import { useTheme } from "@/theme/use-theme";
import { TextInput, View } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { useState, type ComponentProps } from "react";

type TextInputProps = ComponentProps<typeof TextInput>;

export type InputType = "text" | "email" | "password";

export type InputProps = Omit<TextInputProps, "secureTextEntry"> & {
  type?: InputType;
};

const TYPE_DEFAULTS: Record<InputType, Partial<TextInputProps>> = {
  text: {},
  email: {
    accessibilityLabel: "Email",
    autoCapitalize: "none",
    autoComplete: "email",
    autoCorrect: false,
    keyboardType: "email-address",
    placeholder: "you@example.com",
    textContentType: "emailAddress",
  },
  password: {
    accessibilityLabel: "Password",
    autoCapitalize: "none",
    autoComplete: "password",
    autoCorrect: false,
    placeholder: "Your password",
    returnKeyType: "done",
  },
};

export function Input({ type = "text", className, ...props }: InputProps) {
  const { colors } = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPassword = type === "password";

  const field = (
    <TextInput
      selectionColor={colors.accent}
      placeholderTextColor={colors.placeholder}
      {...TYPE_DEFAULTS[type]}
      {...props}
      secureTextEntry={isPassword && !isPasswordVisible}
      className={cn(
        "h-input min-w-0 rounded-md border border-border bg-card px-space-md type-value text-foreground focus:border-accent",
        isPassword && "pr-field-icon",
        className,
      )}
    />
  );

  if (!isPassword) {
    return field;
  }

  const ToggleIcon = isPasswordVisible ? EyeOff : Eye;

  return (
    <View className="relative">
      {field}
      <IconButton
        icon={ToggleIcon}
        label={isPasswordVisible ? "Hide password" : "Show password"}
        color={colors.mutedForeground}
        hitSlop={4}
        size="sm"
        className="absolute top-space-3xs right-space-3xs"
        onPress={() => setIsPasswordVisible((current) => !current)}
      />
    </View>
  );
}
