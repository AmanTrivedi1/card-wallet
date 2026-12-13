import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { copySensitiveText } from "@/lib/clipboard";

type RecoveryKeyCardProps = {
  recoveryKey: string;
};

/** Shows the recovery key in two readable rows, with a copy button. */
export function RecoveryKeyCard({ recoveryKey }: RecoveryKeyCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const groups = recoveryKey.split("-");
  const rows = [groups.slice(0, 4).join("  "), groups.slice(4).join("  ")];

  return (
    <View className="gap-4 rounded-xl border border-border bg-card p-5">
      <Text className="font-body-semibold text-xs tracking-label text-muted-foreground uppercase">
        Recovery key
      </Text>
      <View accessible accessibilityLabel={`Recovery key ${recoveryKey}`} className="gap-1">
        {rows.map((row) => (
          <Text
            key={row}
            selectable
            className="text-center font-body-semibold text-base tracking-card text-foreground"
          >
            {row}
          </Text>
        ))}
      </View>
      <Button
        variant="secondary"
        title={isCopied ? "Copied · clears in 30 s" : "Copy recovery key"}
        onPress={() => {
          void copySensitiveText(recoveryKey).then(() => setIsCopied(true));
        }}
      />
    </View>
  );
}
