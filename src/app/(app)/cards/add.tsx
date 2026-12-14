import { Nfc } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { CARD_FORM_MESSAGES, NFC_MESSAGES } from "@/features/cards/cards.messages";
import { CardForm } from "@/features/cards/components/card-form";
import { CardFormScreen } from "@/features/cards/components/card-form-screen";
import { useCardForm } from "@/features/cards/hooks/use-card-form";
import { CardNfcSheet } from "@/features/cards/nfc/card-nfc-sheet";
import { useCardNfc } from "@/features/cards/nfc/use-card-nfc";

export default function AddCardScreen() {
  const form = useCardForm();
  const nfc = useCardNfc(form.applyScan);

  return (
    <CardFormScreen form={form}>
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          {CARD_FORM_MESSAGES.addTitleStart}
          <Text className="font-display-italic text-accent">{CARD_FORM_MESSAGES.titleAccent}</Text>
        </Text>
        {nfc.supported && (
          <Button
            variant="secondary"
            className="h-12 px-3"
            icon={Nfc}
            title={NFC_MESSAGES.scan}
            onPress={nfc.scan}
            disabled={form.isSubmitting}
          />
        )}
      </View>

      <CardForm form={form} />
      <CardNfcSheet nfc={nfc} />
    </CardFormScreen>
  );
}
