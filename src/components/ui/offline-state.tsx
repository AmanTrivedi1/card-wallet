import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { offlineIllustration } from "./illustrations";

export type OfflineStateProps = {
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
};

export function OfflineState({ onRetry, isRetrying, className }: OfflineStateProps) {
  return (
    <EmptyState
      className={className}
      illustration={offlineIllustration}
      title="no "
      accent="internet"
      description="Check your Wi-Fi or mobile data, then try again."
    >
      <Button title="Try again" loading={isRetrying} onPress={onRetry} />
    </EmptyState>
  );
}
