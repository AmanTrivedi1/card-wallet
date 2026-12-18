import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";

type CardRefreshNoticeProps = { onRetry: () => void };

export function CardRefreshNotice({ onRetry }: CardRefreshNoticeProps) {
  return (
    <View className="mt-4 gap-1">
      <Notice message={CARD_ERROR_MESSAGES.refreshFailed} />
      <Button variant="link" title="Try again" onPress={onRetry} />
    </View>
  );
}
