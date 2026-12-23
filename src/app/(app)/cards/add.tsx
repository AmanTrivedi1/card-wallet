import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Notice } from "@/components/ui/notice";
import { Camera, Nfc } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
import { useCardNfc } from "@/features/cards/nfc/use-card-nfc";
import { CardForm } from "@/features/cards/components/card-form";
import { useCardForm } from "@/features/cards/hooks/use-card-form";
import { CardNfcSheet } from "@/features/cards/nfc/card-nfc-sheet";
import { useCardCamera } from "@/features/cards/camera/use-card-camera";
import { CAMERA_MESSAGES } from "@/features/cards/camera/camera.messages";
import { CardCameraSheet } from "@/features/cards/camera/card-camera-sheet";
import { CardCameraScreen } from "@/features/cards/camera/card-camera-screen";
import { CardFormScreen } from "@/features/cards/components/card-form-screen";
import { CARD_FORM_MESSAGES, NFC_MESSAGES } from "@/features/cards/cards.messages";

const SCAN_BUTTON_CLASS =
  "size-touch items-center justify-center rounded-md border border-border bg-card active:opacity-70";

export default function AddCardScreen() {
  const { colors } = useTheme();
  const form = useCardForm();
  const nfc = useCardNfc(form.applyScan);
  const camera = useCardCamera(form.applyScan);
  const cameraDisabled = form.isSubmitting || nfc.state !== "closed";
  const nfcDisabled = form.isSubmitting || camera.state !== "closed";

  if (camera.state === "starting" || camera.state === "ready" || camera.state === "reading") {
    return <CardCameraScreen camera={camera} />;
  }

  return (
    <CardFormScreen form={form}>
      <View className="flex-row items-center gap-space-xs">
        <BackButton fallback="/home" />
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          className="flex-1 font-display text-display-md tracking-display text-foreground"
        >
          {CARD_FORM_MESSAGES.addTitleStart}
          <AccentText>{CARD_FORM_MESSAGES.titleAccent}</AccentText>
        </Text>
        {camera.supported && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={CAMERA_MESSAGES.scanLabel}
            accessibilityState={{ disabled: cameraDisabled }}
            onPress={camera.scan}
            disabled={cameraDisabled}
            className={cn(SCAN_BUTTON_CLASS, cameraDisabled && "opacity-60")}
          >
            <Camera color={colors.foreground} size={22} strokeWidth={2} />
          </Pressable>
        )}
        {nfc.supported && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={NFC_MESSAGES.scanLabel}
            accessibilityState={{ disabled: nfcDisabled }}
            onPress={nfc.scan}
            disabled={nfcDisabled}
            className={cn(SCAN_BUTTON_CLASS, nfcDisabled && "opacity-60")}
          >
            <Nfc color={colors.foreground} size={22} strokeWidth={2} />
          </Pressable>
        )}
      </View>

      {camera.review && (
        <Notice variant="success" className="mt-space-md" message={CAMERA_MESSAGES.review} />
      )}
      <CardCameraSheet camera={camera} />
      <CardForm form={form} />
      <CardNfcSheet nfc={nfc} />
    </CardFormScreen>
  );
}
