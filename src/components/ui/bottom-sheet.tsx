import { cn } from "@/utils/cn";
import type { PropsWithChildren } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView, Modal, Pressable, View } from "react-native";

export type BottomSheetProps = PropsWithChildren<{
  isOpen: boolean;
  onClose: () => void;
  isScrollable?: boolean;
}>;

export function BottomSheet({ isOpen, onClose, isScrollable, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior="padding"
        className="flex-1 justify-end"
        style={{ paddingTop: insets.top }}
      >
        <Pressable
          accessibilityLabel="Close"
          accessibilityRole="button"
          onPress={onClose}
          className="absolute inset-0 bg-scrim/60"
        />
        <View
          className={cn(
            "rounded-t-3xl border border-b-0 border-border-strong bg-card px-screen pt-space-sm",
            isScrollable && "shrink",
          )}
          style={{ paddingBottom: insets.bottom }}
        >
          <View className="mb-space-xl h-1 w-10 self-center rounded-full bg-border-strong" />
          <View className="shrink pb-screen">{children}</View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
