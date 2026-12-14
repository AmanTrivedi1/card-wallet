import { Nfc, Lock } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { ScreenActions } from "@/components/ui/screen-actions";
import {
  CARD_FORM_MESSAGES,
  CARD_SCREEN_MESSAGES,
  NFC_MESSAGES,
} from "@/features/cards/cards.messages";
import { CardForm } from "@/features/cards/components/card-form";
import { CardNfcSheet } from "@/features/cards/components/card-nfc-sheet";
import { useCardForm } from "@/features/cards/hooks/use-card-form";
import { useCardNfc } from "@/features/cards/hooks/use-card-nfc";
import { COLORS } from "@/lib/theme";

export default function AddCardScreen() {
  const form = useCardForm();
  const nfc = useCardNfc(form.applyScan);

  return (
    <FormScreen contentClassName="pt-6">
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="text-foreground flex-1 font-display text-display-md tracking-display">
          {CARD_FORM_MESSAGES.addTitleStart}
          <Text className="text-accent font-display-italic">{CARD_FORM_MESSAGES.titleAccent}</Text>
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

      {form.submitError ? <Notice className="mt-4" message={form.submitError} /> : null}

      <ScreenActions className="pt-10 pb-0">
        <View className="flex-row items-center justify-center gap-2">
          <Lock color={COLORS.success} size={14} strokeWidth={2} />
          <Text className="text-muted-foreground font-body text-caption">
            {CARD_SCREEN_MESSAGES.encryptedBeforeSave}
          </Text>
        </View>
        <Button
          title={CARD_FORM_MESSAGES.saveCard}
          loading={form.isSubmitting}
          onPress={() => void form.submit()}
        />
      </ScreenActions>
    </FormScreen>
  );
}
