import { Text, View } from "react-native";
import { Lock } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import type { PropsWithChildren } from "react";
import { Notice } from "@/components/ui/notice";
import { FormScreen } from "@/components/ui/form-screen";
import type { CardFormState } from "@/features/cards/hooks/use-card-form";
import { CARD_FORM_MESSAGES, CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";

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
      contentClassName="pt-space-xl"
      action={action}
      actionHint={
        <>
          {form.submitError ? <Notice message={form.submitError} /> : null}
          <View className="flex-row items-center justify-center gap-space-xs">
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
