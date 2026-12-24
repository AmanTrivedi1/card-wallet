import { useEffect, useState } from "react";
import { useNavigation, type NativeStackNavigationProp } from "expo-router";

const FIRST_ROWS = 10;
// Data that arrives after the slide has ended never sees its event.
const SLIDE_TIMEOUT_MS = 600;

export function useRowsAfterSlide<T>(rows: T[]): T[] {
  const navigation = useNavigation<NativeStackNavigationProp<ReactNavigation.RootParamList>>();
  const [hasSettled, setHasSettled] = useState(false);

  useEffect(() => {
    const settle = () => setHasSettled(true);
    const unsubscribe = navigation.addListener("transitionEnd", settle);
    const timer = setTimeout(settle, SLIDE_TIMEOUT_MS);
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [navigation]);

  return hasSettled ? rows : rows.slice(0, FIRST_ROWS);
}
