import { Lock } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { ScreenActions } from "@/components/ui/screen-actions";
import { CARD_FORM_MESSAGES, CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";
import { CardForm } from "@/features/cards/components/card-form";
import { useCardForm } from "@/features/cards/hooks/use-card-form";
import { COLORS } from "@/lib/theme";

export default function AddCardScreen() {
  const form = useCardForm();

  return (
    <FormScreen contentClassName="pt-6">
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          {CARD_FORM_MESSAGES.addTitleStart}
          <Text className="font-display-italic text-accent">{CARD_FORM_MESSAGES.titleAccent}</Text>
        </Text>
        {/* Space for the design's scan button (camera scanning comes in Phase 5). */}
        <View className="size-12" />
      </View>

      <CardForm form={form} />

      {form.submitError ? <Notice className="mt-4" message={form.submitError} /> : null}

      <ScreenActions className="pt-10 pb-0">
        <View className="flex-row items-center justify-center gap-2">
          <Lock color={COLORS.success} size={14} strokeWidth={2} />
          <Text className="font-body text-caption text-muted-foreground">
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
