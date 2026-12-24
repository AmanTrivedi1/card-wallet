import { cn } from "@/utils/cn";
import { Button } from "./button";
import type { Href } from "expo-router";
import { Text, View } from "react-native";
import { BackButton } from "./back-button";
import { IconButton } from "./icon-button";
import { ScreenTitle } from "./screen-title";
import { SearchField } from "./search-field";
import { HEADER_SWAP_MS } from "@/theme/motion";
import { useState, type ReactNode } from "react";
import { ChevronLeft, Search } from "lucide-react-native";
import { useHardwareBack } from "@/lib/use-hardware-back";
import Animated, {
  FadeIn,
  FadeInRight,
  FadeOut,
  FadeOutRight,
  LayoutAnimationConfig,
} from "react-native-reanimated";

const TITLE_IN = FadeIn.duration(HEADER_SWAP_MS);
const TITLE_OUT = FadeOut.duration(HEADER_SWAP_MS);
const SEARCH_IN = FadeInRight.duration(HEADER_SWAP_MS);
const SEARCH_OUT = FadeOutRight.duration(HEADER_SWAP_MS);

export type SearchHeaderProps = {
  title: string;
  accent: string;
  back: Href;
  placeholder: string;
  search: string;
  onSearch?: (search: string) => void;
  action?: ReactNode;
  summary?: string | null;
  onClearFilters?: () => void;
  className?: string;
};

export function SearchHeader({
  title,
  accent,
  back,
  placeholder,
  search,
  onSearch,
  action,
  summary,
  onClearFilters,
  className,
}: SearchHeaderProps) {
  const [isOpen, setIsOpen] = useState(search !== "");
  const close = () => {
    onSearch?.("");
    setIsOpen(false);
  };
  useHardwareBack(isOpen, close);

  return (
    <View className={cn("gap-space-xs", className)}>
      <View className="min-h-button flex-row items-center gap-space-sm">
        {isOpen ? (
          <IconButton icon={ChevronLeft} label="Close search" variant="square" onPress={close} />
        ) : (
          <BackButton fallback={back} />
        )}
        <LayoutAnimationConfig skipEntering>
          {isOpen && onSearch ? (
            <Animated.View
              key="search"
              entering={SEARCH_IN}
              exiting={SEARCH_OUT}
              style={{ flex: 1 }}
            >
              <View className="-my-space-2xs">
                <SearchField
                  placeholder={placeholder}
                  value={search}
                  onChange={onSearch}
                  onClose={close}
                />
              </View>
            </Animated.View>
          ) : (
            <Animated.View key="title" entering={TITLE_IN} exiting={TITLE_OUT} style={{ flex: 1 }}>
              <ScreenTitle title={title} accent={accent} />
            </Animated.View>
          )}
        </LayoutAnimationConfig>
        <View className="flex-row gap-space-xs">
          {isOpen ? null : (
            <IconButton
              icon={Search}
              label={placeholder}
              variant="square"
              disabled={!onSearch}
              onPress={() => setIsOpen(true)}
            />
          )}
          {action}
        </View>
      </View>
      {summary ? (
        <View className="flex-row items-center gap-space-sm">
          <Text className="flex-1 type-description text-muted-foreground">{summary}</Text>
          {onClearFilters ? (
            <Button title="Clear filters" variant="link" hitSlop={8} onPress={onClearFilters} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
