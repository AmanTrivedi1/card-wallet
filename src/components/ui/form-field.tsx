import type { ReactNode } from "react";
import {
  useController,
  type Control,
  type FieldPathByValue,
  type FieldValues,
  type RefCallBack,
} from "react-hook-form";
import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";

export type FormFieldInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  onBlur: () => void;
  ref: RefCallBack;
};

export type FormFieldProps<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string>,
> = {
  control: Control<TValues>;
  name: TName;
  label: string;
  children: (input: FormFieldInputProps) => ReactNode;
};

export function FormField<
  TValues extends FieldValues,
  TName extends FieldPathByValue<TValues, string>,
>({ control, name, label, children }: FormFieldProps<TValues, TName>) {
  const { field, fieldState } = useController({ control, name });

  return (
    <View className="gap-2">
      <FieldLabel label={label} />
      {children({
        value: field.value,
        onChangeText: field.onChange,
        onBlur: field.onBlur,
        ref: field.ref,
      })}
      {fieldState.error?.message ? (
        <Text className="font-body text-xs text-destructive">{fieldState.error.message}</Text>
      ) : null}
    </View>
  );
}
