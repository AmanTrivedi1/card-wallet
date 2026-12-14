type FieldLayout = {
  top: number;
  height: number;
  offset: number;
  viewport: number;
};

const LABEL_SPACE = 32;
const FIELD_GAP = 16;

/** Leave visible inputs alone. For an obscured input, leave room for its label and following fields. */
export function getFormScrollTarget({ top, height, offset, viewport }: FieldLayout): number | null {
  const labelSpace = Math.min(LABEL_SPACE, Math.max(0, viewport - height - FIELD_GAP));
  const visible = top >= offset + labelSpace && top + height <= offset + viewport - FIELD_GAP;
  return visible ? null : Math.max(0, top - labelSpace);
}
