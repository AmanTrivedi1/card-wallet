import { SvgXml } from "react-native-svg";
import { useTheme } from "@/theme/use-theme";
import { getCoverShades, type CoverArt } from "./cover-shades";

const ANCHORS = { center: "xMidYMid slice", right: "xMaxYMid slice" } as const;

export type CoverPictureProps = { art: CoverArt; anchor?: keyof typeof ANCHORS };

export function CoverPicture({ art, anchor = "center" }: CoverPictureProps) {
  const { preference } = useTheme();
  return (
    <SvgXml
      xml={art(getCoverShades(preference))}
      width="100%"
      height="100%"
      preserveAspectRatio={ANCHORS[anchor]}
    />
  );
}
