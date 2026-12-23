export const ICON_SIZE = {
  /** Beside captions. */
  xs: 14,
  /** Inline with text. */
  sm: 16,
  /** At the end of a row, and in small badges. */
  md: 18,
  /** In rows and buttons. */
  lg: 20,
  /** In headers. */
  xl: 22,
  /** For a screen's main icon buttons. */
  xxl: 24,
  /** Alone in a sheet or option. */
  badge: 26,
  /** In the large circle that shows an outcome. */
  status: 34,
} as const;

/** Leave the stroke out for chevrons and small icons: they use the library's 2. */
export const ICON_STROKE = {
  line: 1.8,
  tick: 2.5,
} as const;
