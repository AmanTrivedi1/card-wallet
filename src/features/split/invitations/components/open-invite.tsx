import { useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import * as Clipboard from "expo-clipboard";
import { useTheme } from "@/theme/use-theme";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { AccentText } from "@/components/ui/accent-text";
import { FieldLabel } from "@/components/ui/field-label";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { Clipboard as ClipboardIcon, X } from "lucide-react-native";
import { Keyboard, Pressable, ScrollView, Text, View } from "react-native";
import { parseInviteLink, showInvite } from "@/features/split/invitations/utils/invite-link";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";

export type OpenInviteProps = { onClose: () => void };

export function OpenInvite({ onClose }: OpenInviteProps) {
  useSensitiveScreen();
  const { colors } = useTheme();
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [pasting, setPasting] = useState(false);

  async function paste() {
    setPasting(true);
    setError("");
    try {
      const value = (await Clipboard.getStringAsync()).trim();
      if (!parseInviteLink(value)) {
        setError(messages.statuses.invalid);
        return;
      }
      setLink(value);
    } catch {
      setError(messages.pasteError);
    } finally {
      setPasting(false);
    }
  }

  function review() {
    const token = parseInviteLink(link);
    if (!token) {
      setError(messages.statuses.invalid);
      return;
    }
    Keyboard.dismiss();
    onClose();
    showInvite({ token });
  }

  return (
    <BottomSheet isOpen onClose={onClose}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-space-md">
        <View className="flex-row items-center justify-between">
          <Text accessibilityRole="header" className="flex-1 type-title text-foreground">
            {messages.open}
            <AccentText>{messages.linkAccent}</AccentText>
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={messages.cancel}
            className="size-touch items-center justify-center active:opacity-70"
            onPress={onClose}
          >
            <X color={colors.mutedForeground} size={ICON_SIZE.xl} />
          </Pressable>
        </View>
        <Text className="type-body text-muted-foreground">{messages.pasteHint}</Text>
        <View className="gap-space-xs">
          <FieldLabel label={messages.link} />
          <View className="flex-row items-center rounded-md border border-border-strong">
            <View className="flex-1">
              <Input
                className="border-0"
                accessibilityLabel={messages.link}
                value={link}
                placeholder={messages.linkHint}
                autoCapitalize="none"
                autoCorrect={false}
                type="password"
                autoComplete="off"
                importantForAutofill="no"
                editable={!pasting}
                onChangeText={(value) => {
                  setError("");
                  setLink(value);
                }}
              />
            </View>
            {!link && (
              <Button
                className="mx-space-sm min-h-touch"
                hitSlop={12}
                icon={ClipboardIcon}
                variant="link"
                title={messages.pasteAction}
                loading={pasting}
                onPress={paste}
              />
            )}
          </View>
        </View>
        {error && <Notice message={error} />}
        <Button title={messages.reviewLink} disabled={pasting} onPress={review} />
        <Text className="text-center type-description text-muted-foreground">
          {messages.reviewHint}
        </Text>
      </ScrollView>
    </BottomSheet>
  );
}
