import { View } from "react-native";
import { Notice } from "@/components/ui/notice";
import { Camera, Nfc } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useCardNfc } from "@/features/cards/nfc/use-card-nfc";
import { StepTransition } from "@/components/ui/step-transition";
import { CardForm } from "@/features/cards/components/card-form";
import { useCardForm } from "@/features/cards/hooks/use-card-form";
import { CardNfcSheet } from "@/features/cards/nfc/card-nfc-sheet";
import { useCardCamera } from "@/features/cards/camera/use-card-camera";
import { CAMERA_MESSAGES } from "@/features/cards/camera/camera.messages";
import { CardCameraSheet } from "@/features/cards/camera/card-camera-sheet";
import { CardCameraScreen } from "@/features/cards/camera/card-camera-screen";
import { CardFormScreen } from "@/features/cards/components/card-form-screen";
import { CARD_FORM_MESSAGES, NFC_MESSAGES } from "@/features/cards/cards.messages";

export default function AddCardScreen() {
  const form = useCardForm();
  const nfc = useCardNfc(form.applyScan);
  const camera = useCardCamera(form.applyScan);
  const cameraDisabled = form.isSubmitting || nfc.state !== "closed";
  const nfcDisabled = form.isSubmitting || camera.state !== "closed";

  const isScanning =
    camera.state === "starting" || camera.state === "ready" || camera.state === "reading";

  return (
    <StepTransition step={isScanning ? 1 : 0}>
      {isScanning ? (
        <CardCameraScreen camera={camera} />
      ) : (
        <CardFormScreen form={form}>
          <ScreenHeader
            back="/home"
            title={CARD_FORM_MESSAGES.addTitleStart}
            accent={CARD_FORM_MESSAGES.titleAccent}
            action={
              <View className="flex-row gap-space-xs">
                {camera.supported && (
                  <IconButton
                    icon={Camera}
                    label={CAMERA_MESSAGES.scanLabel}
                    variant="square"
                    disabled={cameraDisabled}
                    onPress={camera.scan}
                  />
                )}
                {nfc.supported && (
                  <IconButton
                    icon={Nfc}
                    label={NFC_MESSAGES.scanLabel}
                    variant="square"
                    disabled={nfcDisabled}
                    onPress={nfc.scan}
                  />
                )}
              </View>
            }
          />

          {camera.review && (
            <Notice variant="success" className="mt-space-md" message={CAMERA_MESSAGES.review} />
          )}
          <CardCameraSheet camera={camera} />
          <CardForm form={form} />
          <CardNfcSheet nfc={nfc} />
        </CardFormScreen>
      )}
    </StepTransition>
  );
}
