import type { Ref } from "react";
import type { CameraLine } from "./camera.types";
import type { NativeSyntheticEvent, ViewProps } from "react-native";
import { requireNativeView, requireOptionalNativeModule } from "expo";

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
