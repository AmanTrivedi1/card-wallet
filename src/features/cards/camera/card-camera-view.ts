import { requireNativeView, requireOptionalNativeModule } from "expo";
import type { Ref } from "react";
import type { NativeSyntheticEvent, ViewProps } from "react-native";
import type { CameraLine } from "./camera.types";

export type CameraHandle = {
  read: () => Promise<string[]>;
  readWithLayout?: () => Promise<CameraLine[]>;
};

type CameraViewProps = ViewProps & {
  ref: Ref<CameraHandle>;
  torch: boolean;
  onReady: (event: NativeSyntheticEvent<{ hasFlash: boolean }>) => void;
  onUnavailable: () => void;
};

const camera = requireOptionalNativeModule<{ hasCamera: () => boolean }>("CardCamera");

export const CardCameraView = camera?.hasCamera()
  ? requireNativeView<CameraViewProps>("CardCamera")
  : null;
