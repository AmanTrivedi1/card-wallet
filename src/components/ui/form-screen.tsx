import { cn } from "@/utils/cn";
import { ScreenFooter } from "./screen-footer";
import { Button, type ButtonProps } from "./button";
import { getFormScrollTarget } from "@/utils/form-scroll";
import { ScreenCaptureGuard } from "./screen-capture-guard";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRef, type ComponentRef, type PropsWithChildren, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  View,
} from "react-native";

type FormAction = Pick<ButtonProps, "title" | "loading" | "disabled" | "variant"> & {
  onPress?: () => void;
};

export type FormScreenProps = PropsWithChildren<{
  sensitive?: boolean;
  contentClassName?: string;
  action?: FormAction;
  secondaryAction?: Pick<FormAction, "title" | "onPress">;
  actionHint?: ReactNode;
}>;

export function FormScreen({
  children,
  sensitive = false,
  contentClassName,
  action,
  secondaryAction,
  actionHint,
}: FormScreenProps) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ComponentRef<typeof View>>(null);
  const viewport = useRef(0);
  const offset = useRef(0);

  // Use the space above the fixed footer, including when the keyboard changes height.
  const revealInput = () => {
    const input = TextInput.State.currentlyFocusedInput();
    if (!input || !content.current || !viewport.current) return;
    input.measureLayout(content.current, (_, top, __, height) => {
      if (input !== TextInput.State.currentlyFocusedInput()) return;
      const y = getFormScrollTarget({
        top,
        height,
        offset: offset.current,
        viewport: viewport.current,
      });
      if (y !== null) scroll.current?.scrollTo({ y, animated: true });
    });
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    const shrank = height < viewport.current;
    viewport.current = height;
    if (shrank) revealInput();
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    offset.current = event.nativeEvent.contentOffset.y;
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      {sensitive ? <ScreenCaptureGuard /> : null}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" || action ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          ref={scroll}
          innerViewRef={content}
          onFocus={action ? revealInput : undefined}
          onLayout={action ? handleLayout : undefined}
          onScroll={action ? handleScroll : undefined}
          scrollEventThrottle={action ? 16 : undefined}
          className="flex-1"
          contentContainerClassName={cn(
            "grow px-screen pt-screen-top pb-space-lg",
            contentClassName,
          )}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
        {action ? (
          <ScreenFooter>
            {actionHint}
            <View className="flex-row gap-space-sm">
              {secondaryAction ? (
                <Button
                  className="flex-1"
                  variant="secondary"
                  title={secondaryAction.title}
                  disabled={!secondaryAction.onPress}
                  onPress={() => void secondaryAction.onPress?.()}
                />
              ) : null}
              <Button
                className="flex-1"
                variant={action.variant}
                title={action.title}
                loading={action.loading}
                disabled={action.disabled || !action.onPress}
                onPress={() => void action.onPress?.()}
              />
            </View>
          </ScreenFooter>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
