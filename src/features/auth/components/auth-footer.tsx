import { Link, type Href } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { cn } from "@/lib/utils";

type AuthFooterProps = {
  prompt: string;
  action: string;
  href: Href;
  className?: string;
};

export function AuthFooter({ prompt, action, href, className }: AuthFooterProps) {
  return (
    <View className={cn("flex-row flex-wrap items-center justify-center", className)}>
      <Text className="font-body text-sm text-muted-foreground">{prompt} </Text>
      <Link href={href} asChild>
        <Pressable accessibilityRole="link" hitSlop={4}>
          <Text className="font-body-semibold text-sm text-accent">{action}</Text>
        </Pressable>
      </Link>
    </View>
  );
}
