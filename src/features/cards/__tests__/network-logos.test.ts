import { parse } from "react-native-svg";
import logos from "@/features/cards/assets/network-logos.json";
import { CARD_NETWORKS } from "@/features/cards/cards.constants";

describe("card network logos", () => {
  it("only includes the supported named networks", () => {
    expect(Object.keys(logos).sort()).toEqual(
      CARD_NETWORKS.filter((network) => network !== "other").sort(),
    );
  });
  it.each(Object.entries(logos))(
    "parses the local %s logo without external resources",
    (_, xml) => {
      expect(xml).not.toMatch(/href=|<image|<script/i);
      expect(parse(xml)?.props.viewBox).toBe("0 0 120 80");
    },
  );
});
