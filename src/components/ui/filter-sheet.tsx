import { Button } from "./button";
import { AccentText } from "./accent-text";
import { BottomSheet } from "./bottom-sheet";
import type { PropsWithChildren } from "react";
import { ScrollView, Text, View } from "react-native";

type FilterAction = { title: string; onPress: () => void };

export type FilterSheetProps = PropsWithChildren<{
  title: string;
  accent: string;
  action: FilterAction;
  secondaryAction?: FilterAction;
  onClose: () => void;
}>;

export function FilterSheet({
  title,
  accent,
  action,
  secondaryAction,
  onClose,
  children,
}: FilterSheetProps) {
  return (
    <BottomSheet isOpen isScrollable onClose={onClose}>
      <Text accessibilityRole="header" className="type-title text-foreground">
        {title}
        <AccentText>{accent}</AccentText>
      </Text>
      <ScrollView
        className="mt-space-lg"
        contentContainerClassName="gap-space-lg"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      <View className="flex-row gap-space-sm pt-space-xl">
        {secondaryAction && <Button className="flex-1" variant="secondary" {...secondaryAction} />}
        <Button className="flex-1" {...action} />
      </View>
    </BottomSheet>
  );
}
