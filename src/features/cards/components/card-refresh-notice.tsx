import { RetryNotice } from "@/components/ui/retry-notice";
import { CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";

type CardRefreshNoticeProps = { isRetrying: boolean; onRetry: () => void };

export function CardRefreshNotice({ isRetrying, onRetry }: CardRefreshNoticeProps) {
  return (
    <RetryNotice
      className="mt-space-md"
      message={CARD_ERROR_MESSAGES.refreshFailed}
      isRetrying={isRetrying}
      onRetry={onRetry}
    />
  );
}
