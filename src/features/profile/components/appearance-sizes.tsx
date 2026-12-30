import { View } from "react-native";
import { StepSlider } from "@/components/ui/step-slider";
import { SIZE_CONTROLS, SIZE_STEPS } from "@/theme/theme.types";
import type { SizeControl, SizeStep, ThemeSizes } from "@/theme/theme.types";
import { PROFILE_MESSAGES as messages } from "@/features/profile/profile.messages";

const STEPS = SIZE_STEPS.map((value) => ({ value, label: messages.sizeSteps[value] }));

type AppearanceSizesProps = {
  sizes: ThemeSizes;
  onSelect: (control: SizeControl, step: SizeStep) => void;
  disabled: boolean;
};

export function AppearanceSizes({ sizes, onSelect, disabled }: AppearanceSizesProps) {
  return (
    <View className="flex-1 justify-between gap-space-xs">
      {SIZE_CONTROLS.map((control) => (
        <StepSlider
          key={control}
          label={messages.sizeControls[control]}
          steps={STEPS}
          value={sizes[control]}
          onChange={(step) => onSelect(control, step)}
          disabled={disabled}
        />
      ))}
    </View>
  );
}
