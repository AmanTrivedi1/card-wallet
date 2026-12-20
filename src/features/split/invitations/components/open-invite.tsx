import { Link2 } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { INVITE_MESSAGES as messages } from "@/features/split/invitations/invitations.messages";
import { parseInviteLink, showInvite } from "@/features/split/invitations/utils/invite-link";

export function OpenInvite() {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [invalid, setInvalid] = useState(false);
  function review() {
    const token = parseInviteLink(link);
    if (!token) {
      setInvalid(true);
      return;
    }
    setOpen(false);
    setLink("");
    showInvite({ token });
  }
  if (!open)
    return (
      <Button icon={Link2} variant="link" title={messages.paste} onPress={() => setOpen(true)} />
    );
  return (
    <View className="gap-2">
      <Input
        accessibilityLabel={messages.link}
        value={link}
        placeholder={messages.linkHint}
        autoCapitalize="none"
        autoCorrect={false}
        type="password"
        autoComplete="off"
        importantForAutofill="no"
        onChangeText={(value) => {
          setInvalid(false);
          setLink(value);
        }}
      />
      {invalid && <Notice message={messages.statuses.invalid} />}
      <Button variant="secondary" title={messages.review} onPress={review} />
      <Button
        variant="link"
        title={messages.cancel}
        onPress={() => {
          setOpen(false);
          setLink("");
          setInvalid(false);
        }}
      />
    </View>
  );
}
