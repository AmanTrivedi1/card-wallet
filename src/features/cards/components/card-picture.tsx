import { Image } from "react-native";
import type { CardDesign } from "@/features/cards/cards.types";
import { CARD_ASPECT_RATIO } from "@/features/cards/cards.constants";
import { useCardPicture } from "@/features/cards/hooks/use-card-picture";

export type CardPictureProps = {
  design: CardDesign;
  isSmall?: boolean;
  onLoad?: () => void;
  className?: string;
};

export function CardPicture({ design, isSmall = false, onLoad, className }: CardPictureProps) {
  const source = useCardPicture(design.id, isSmall);

  return (
    <Image
      accessible={false}
      source={source}
      onLoad={onLoad}
      className={className}
      style={{ aspectRatio: design.isUpright ? 1 / CARD_ASPECT_RATIO : CARD_ASPECT_RATIO }}
    />
  );
}
