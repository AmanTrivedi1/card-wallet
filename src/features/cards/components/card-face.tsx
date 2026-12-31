import { cn } from "@/utils/cn";
import { CardFrame } from "./card-frame";
import { Card } from "@/components/ui/card";
import { CardPicture } from "./card-picture";
import { Pressable, View } from "react-native";
import { useState, type ReactNode } from "react";
import { CardPlainDetails } from "./card-plain-details";
import { CardPictureDetails } from "./card-picture-details";
import type { CardNetwork } from "@/features/cards/cards.types";
import { findCardDesign } from "@/features/cards/utils/card-design";

export type CardFaceProps = {
  issuerName: string;
  subtitle?: string;
  numberText: string;
  nameOnCard?: string;
  expiry?: string;
  network: CardNetwork;
  designId: string | null;
  badge?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
  className?: string;
};

export function CardFace({
  designId,
  onPress,
  accessibilityLabel,
  children,
  className,
  ...details
}: CardFaceProps) {
  const design = findCardDesign(designId);
  const [loadedId, setLoadedId] = useState<string>();
  const isPictureShown = design !== undefined && loadedId === design.id;

  const face = (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={onPress ? "button" : undefined}
      disabled={!onPress}
      onPress={onPress}
      className={cn(
        "grow active:opacity-70",
        isPictureShown ? "py-space-sm pr-space-md pl-space-2xl" : "p-space-lg",
      )}
    >
      {design?.isUpright ? (
        <View className="grow flex-row items-center gap-space-md">
          <CardPicture
            design={design}
            className="w-1/3 rounded-md border border-border-strong bg-raised"
          />
          <View className="min-w-0 flex-1 self-stretch">
            <CardPlainDetails {...details} network={undefined} />
          </View>
        </View>
      ) : (
        <>
          {design ? (
            <CardPicture
              design={design}
              onLoad={() => setLoadedId(design.id)}
              className="absolute inset-x-0 top-0"
            />
          ) : null}
          {isPictureShown ? (
            <CardPictureDetails hasCornerLogo={design.hasCornerLogo} {...details} />
          ) : (
            <CardPlainDetails {...details} />
          )}
        </>
      )}
    </Pressable>
  );

  return (
    <Card variant="flush" className={className}>
      {design ? (
        <>
          <CardFrame>{face}</CardFrame>
          {children}
        </>
      ) : (
        <CardFrame>
          {face}
          {children}
        </CardFrame>
      )}
    </Card>
  );
}
