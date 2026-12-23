import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { copySensitiveText } from "@/lib/clipboard";
import { VAULT_ERROR_MESSAGES } from "@/features/vault/vault.messages";

type RecoveryKeyCardProps = {
  recoveryKey: string;
};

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
    <View className="gap-space-md rounded-xl border border-border bg-card p-space-lg">
      <Text className="font-body-semibold text-xs tracking-label text-muted-foreground uppercase">
        Recovery key
      </Text>
      <View accessible accessibilityLabel={`Recovery key ${recoveryKey}`} className="gap-space-2xs">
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
