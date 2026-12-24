import { useRef } from "react";
import { FieldLabel } from "./field-label";
import { Text, View, type GestureResponderEvent } from "react-native";

type Track = { x: number; width: number };

export function nearestStep(touchX: number, { x, width }: Track, count: number) {
  if (!width) return 0;
  const position = Math.min(1, Math.max(0, (touchX - x) / width));
  return Math.round(position * (count - 1));
}

export type StepSliderProps<T extends string> = {
  label: string;
  steps: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

export function StepSlider<T extends string>({
  label,
  steps,
  value,
  onChange,
  disabled,
}: StepSliderProps<T>) {
  const track = useRef<Track>({ x: 0, width: 0 });
  const selected = steps.findIndex((step) => step.value === value);

  const select = (index: number) => {
    const step = steps[index];
    if (step && step.value !== value && !disabled) onChange(step.value);
  };
  const follow = ({ nativeEvent }: GestureResponderEvent) => {
    if (track.current.width) {
      select(nearestStep(nativeEvent.locationX, track.current, steps.length));
    }
  };

  return (
    <View>
      <View className="flex-row items-center justify-between gap-space-sm">
        <FieldLabel className="shrink" label={label} />
        <Text className="type-caption text-muted-foreground">{steps[selected]?.label}</Text>
      </View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: steps[selected]?.label }}
        accessibilityState={{ disabled }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) =>
          select(selected + (nativeEvent.actionName === "increment" ? 1 : -1))
        }
        onStartShouldSetResponder={() => !disabled}
        onResponderTerminationRequest={() => false}
        onResponderGrant={follow}
        onResponderMove={follow}
        className="h-touch justify-center"
      >
        <View
          pointerEvents="none"
          onLayout={({ nativeEvent }) => {
            track.current = nativeEvent.layout;
          }}
          className="mx-space-sm h-1.5 justify-center rounded-full bg-track-strong"
        >
          <View
            className="absolute left-0 h-1.5 rounded-full bg-accent"
            style={{ width: `${(selected / (steps.length - 1)) * 100}%` }}
          />
          <View className="flex-row items-center justify-between">
            {steps.map((step, index) => (
              <View key={step.value} className="h-1.5 w-0 items-center justify-center">
                {index === selected ? (
                  <View className="size-6 rounded-full bg-foreground" />
                ) : (
                  <View className="size-1 rounded-full bg-muted-foreground" />
                )}
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
