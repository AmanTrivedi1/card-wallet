import type { PropsWithChildren } from "react";
import { KeyboardAvoidingView, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type BottomSheetProps = PropsWithChildren<{
  isOpen: boolean;
  onClose: () => void;
}>;

/** A panel that slides up from the bottom over a dimmed screen (design 13). */
export function BottomSheet({ isOpen, onClose, children }: BottomSheetProps) {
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
      <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end">
        <Pressable
          accessibilityLabel="Close"
          accessibilityRole="button"
          onPress={onClose}
          className="absolute inset-0 bg-black/60"
        />
        <View
          className="rounded-t-3xl border border-b-0 border-border-strong bg-card px-6 pt-3"
          style={{ paddingBottom: insets.bottom + 24 }}
        >
          <View className="mb-6 h-1 w-10 self-center rounded-full bg-border-strong" />
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
