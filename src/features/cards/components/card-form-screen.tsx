import { Lock } from "lucide-react-native";
import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { CARD_FORM_MESSAGES, CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";
import type { CardFormState } from "@/features/cards/hooks/use-card-form";
import { useTheme } from "@/theme/use-theme";

type CardFormScreenProps = PropsWithChildren<{ form: CardFormState }>;

export function CardFormScreen({ form, children }: CardFormScreenProps) {
  const { colors } = useTheme();
  const action = form.loadError
    ? undefined
    : {
        title: form.isEditing ? CARD_FORM_MESSAGES.saveChanges : CARD_FORM_MESSAGES.saveCard,
        loading: form.isSubmitting,
        onPress: form.submit,
      };
  return (
    <FormScreen
      sensitive
      contentClassName="pt-6"
      action={action}
      actionHint={
        <>
          {form.submitError ? <Notice message={form.submitError} /> : null}
          <View className="flex-row items-center justify-center gap-2">
            <Lock color={colors.success} size={14} strokeWidth={2} />
            <Text className="font-body text-caption text-muted-foreground">
              {CARD_SCREEN_MESSAGES.encryptedBeforeSave}
            </Text>
          </View>
        </>
      }
    >
      {children}
    </FormScreen>
  );
}
