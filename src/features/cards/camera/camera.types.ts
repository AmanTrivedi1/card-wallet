export type ScanMode = "horizontal" | "vertical";

export type TextBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type CameraText = { text: string; bounds: TextBounds | null };

export type CameraLine = CameraText & { elements: CameraText[] };
