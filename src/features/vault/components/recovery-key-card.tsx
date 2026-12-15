import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { VAULT_ERROR_MESSAGES } from "@/features/vault/vault.messages";
import { copySensitiveText } from "@/lib/clipboard";

type RecoveryKeyCardProps = {
  recoveryKey: string;
};

/** Shows the recovery key in two readable rows, with a copy button. */
export function RecoveryKeyCard({ recoveryKey }: RecoveryKeyCardProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copyKey = async () => {
    try {
      await copySensitiveText(recoveryKey);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };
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
            className="text-center font-body-semibold text-base tracking-card text-foreground"
          >
            {row}
          </Text>
        ))}
      </View>
      <Button
        variant="secondary"
        title={copyStatus === "copied" ? "Copied" : "Copy recovery key"}
        onPress={() => void copyKey()}
      />
      {copyStatus === "failed" ? <Notice message={VAULT_ERROR_MESSAGES.copyFailed} /> : null}
    </View>
  );
}
