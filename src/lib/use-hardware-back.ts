import { BackHandler } from "react-native";
import { useIsFocused } from "expo-router";
import { useEffect, useEffectEvent } from "react";

export function useHardwareBack(isActive: boolean, onBack: () => void) {
  const isFocused = useIsFocused();
  const handleBack = useEffectEvent(onBack);
  useEffect(() => {
    if (!isActive || !isFocused) return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  }, [isActive, isFocused]);
}
