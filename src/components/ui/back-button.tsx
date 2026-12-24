import { IconButton } from "./icon-button";
import { router, type Href } from "expo-router";
import { ChevronLeft } from "lucide-react-native";

export type BackButtonProps = {
  fallback: Href;
};

export function BackButton({ fallback }: BackButtonProps) {
  return (
    <IconButton
      icon={ChevronLeft}
      label="Go back"
      variant="square"
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace(fallback);
        }
      }}
    />
  );
}
