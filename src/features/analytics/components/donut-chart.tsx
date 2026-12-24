import { Text, View } from "react-native";
import { readableText } from "@/theme/utils/custom-color";
import Svg, { G, Path, Text as SvgText } from "react-native-svg";

export type DonutSlice = {
  id: string;
  share: number;
  color: string;
};

export type DonutChartProps = {
  slices: DonutSlice[];
  centerValue: string;
  centerLabel: string;
  accessibilityLabel: string;
};

type Arc = DonutSlice & { start: number; end: number; middle: number };

export const DONUT_SIZE = 240;
export const DONUT_RADIUS = 110;
export const DONUT_THICKNESS = 40;
const GAP_DEGREES = 1.2;
const MIN_LABEL_SHARE = 0.08;
const FULL_SWEEP = 359.99;

const point = (radius: number, degrees: number) => {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return {
    x: DONUT_SIZE / 2 + radius * Math.cos(radians),
    y: DONUT_SIZE / 2 + radius * Math.sin(radians),
  };
};

function toArcs(slices: DonutSlice[], gap: number): Arc[] {
  const arcs: Arc[] = [];
  let cursor = 0;
  for (const slice of slices) {
    const sweep = Math.min(slice.share * 360, FULL_SWEEP);
    const start = cursor + gap / 2;
    arcs.push({
      ...slice,
      start,
      end: Math.max(start, cursor + sweep - gap / 2),
      middle: cursor + sweep / 2,
    });
    cursor += sweep;
  }
  return arcs;
}

function segmentPath(start: number, end: number) {
  const inner = DONUT_RADIUS - DONUT_THICKNESS;
  const large = end - start > 180 ? 1 : 0;
  const a = point(DONUT_RADIUS, start);
  const b = point(DONUT_RADIUS, end);
  const c = point(inner, end);
  const d = point(inner, start);
  return `M ${a.x} ${a.y} A ${DONUT_RADIUS} ${DONUT_RADIUS} 0 ${large} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${inner} ${inner} 0 ${large} 0 ${d.x} ${d.y} Z`;
}

export function DonutChart({
  slices,
  centerValue,
  centerLabel,
  accessibilityLabel,
}: DonutChartProps) {
  const arcs = toArcs(slices, slices.length > 1 ? GAP_DEGREES : 0);

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      className="items-center justify-center self-center"
      style={{ width: DONUT_SIZE, height: DONUT_SIZE }}
    >
      <Svg width={DONUT_SIZE} height={DONUT_SIZE}>
        {arcs.map((arc) => {
          const label = point(DONUT_RADIUS - DONUT_THICKNESS / 2, arc.middle);
          return (
            <G key={arc.id}>
              <Path d={segmentPath(arc.start, arc.end)} fill={arc.color} />
              {arc.share >= MIN_LABEL_SHARE ? (
                <SvgText
                  x={label.x}
                  y={label.y + 4}
                  fontSize={12}
                  fontWeight="600"
                  fill={readableText(arc.color)}
                  textAnchor="middle"
                >
                  {`${Math.round(arc.share * 100)}%`}
                </SvgText>
              ) : null}
            </G>
          );
        })}
      </Svg>
      <View className="absolute items-center" pointerEvents="none">
        <Text className="type-amount-sm text-foreground">{centerValue}</Text>
        <Text className="type-caption text-muted-foreground">{centerLabel}</Text>
      </View>
    </View>
  );
}
