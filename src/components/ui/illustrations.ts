import type { ThemeColors } from "@/theme/colors";

export type Illustration = (colors: ThemeColors) => string;

type Rect = [x: number, y: number, width: number, height: number];

const draw = (shapes: string) =>
  `<svg viewBox="0 0 240 160" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;

const solid = (c: ThemeColors, [x, y, width, height]: Rect, radius = 14) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${c.card}" stroke="${c.trackStrong}"/>`;

const outline = (c: ThemeColors, [x, y, width, height]: Rect, angle = 0, radius = 14) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" stroke="${c.placeholder}" stroke-opacity="0.6" stroke-width="1.2" stroke-dasharray="4 4" transform="rotate(${angle} ${x + width / 2} ${y + height / 2})"/>`;

const line = (c: ThemeColors, x: number, y: number, width: number) =>
  `<rect x="${x}" y="${y}" width="${width}" height="6" rx="3" fill="${c.track}"/>`;

const person = (x: number, y: number, stroke: string, fill = "none") =>
  `<circle cx="${x}" cy="${y - 11}" r="10" fill="${fill}" stroke="${stroke}"/><path d="M${x - 19} ${y + 20}a19 17 0 0 1 38 0" fill="${fill}" stroke="${stroke}"/>`;

const badge = (c: ThemeColors, x: number, y: number, radius: number) =>
  `<circle cx="${x}" cy="${y}" r="${radius}" fill="${c.accent}" stroke="${c.background}" stroke-width="4"/>`;

export const cardIllustration: Illustration = (c) =>
  draw(
    outline(c, [42, 32, 156, 96], -8, 16) +
      solid(c, [42, 34, 156, 96], 16) +
      line(c, 58, 50, 30) +
      line(c, 58, 110, 46) +
      `<g stroke="${c.accent}"><circle cx="120" cy="82" r="20"/><path d="M120 74v16M112 82h16"/></g>`,
  );

const CALENDAR_DAYS = [0, 1, 2, 3].flatMap((column) =>
  [0, 1, 2].map((row) => ({ x: 84 + column * 24, y: 76 + row * 21 })),
);

export const calendarIllustration: Illustration = (c) =>
  draw(
    outline(c, [66, 28, 108, 108], 9) +
      solid(c, [66, 30, 108, 108]) +
      `<path d="M66 58h108" stroke="${c.trackStrong}"/><path d="M94 22v16M146 22v16" stroke="${c.accent}"/>` +
      CALENDAR_DAYS.map(
        ({ x, y }) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c.placeholder}"/>`,
      ).join("") +
      badge(c, 132, 97, 16) +
      `<path d="M125 97l5 5 9-10" stroke="${c.accentForeground}" stroke-width="2.2"/>`,
  );

export const peopleIllustration: Illustration = (c) => {
  const card = (x: number) =>
    solid(c, [x, 42, 72, 90]) +
    person(x + 36, 84, c.placeholder, c.track) +
    line(c, x + 18, 114, 36);
  return draw(
    outline(c, [84, 20, 72, 92]) +
      `<g transform="rotate(-9 82 86)">${card(46)}</g><g transform="rotate(9 158 86)">${card(122)}</g>` +
      badge(c, 120, 122, 18) +
      `<path d="M120 114v16M112 122h16" stroke="${c.accentForeground}" stroke-width="2.2"/>`,
  );
};

export const friendIllustration: Illustration = (c) =>
  draw(
    outline(c, [130, 36, 68, 90], 8) +
      person(170, 82, c.placeholder) +
      solid(c, [48, 30, 82, 102]) +
      person(89, 76, c.accent) +
      line(c, 68, 112, 42) +
      badge(c, 131, 94, 17) +
      `<path d="M127 98l8-8M126 90l3-3a5 5 0 0 1 7 7l-1 1M136 98l-3 3a5 5 0 0 1-7-7l1-1" stroke="${c.accentForeground}" stroke-width="1.9"/>`,
  );

export const timelineIllustration: Illustration = (c) =>
  draw(
    outline(c, [50, 28, 140, 104], -6) +
      solid(c, [50, 28, 140, 106]) +
      `<path d="M74 52v58" stroke="${c.trackStrong}"/><circle cx="74" cy="52" r="7" fill="${c.accent}"/>` +
      [81, 110]
        .map((y) => `<circle cx="74" cy="${y}" r="7" fill="${c.card}" stroke="${c.placeholder}"/>`)
        .join("") +
      line(c, 94, 45, 58) +
      line(c, 94, 56, 34) +
      line(c, 94, 74, 44) +
      line(c, 94, 85, 28) +
      line(c, 94, 103, 66) +
      line(c, 94, 114, 38),
  );

export const statementIllustration: Illustration = (c) =>
  draw(
    outline(c, [72, 22, 92, 116], 8) +
      `<g stroke="${c.trackStrong}"><path d="M86 22h52l26 26v76a14 14 0 0 1-14 14H86a14 14 0 0 1-14-14V36a14 14 0 0 1 14-14z" fill="${c.card}"/><path d="M138 22v14a12 12 0 0 0 12 12h14"/></g>` +
      line(c, 86, 44, 36) +
      line(c, 86, 57, 24) +
      `<g fill="${c.track}" stroke="${c.placeholder}"><rect x="88" y="98" width="11" height="22" rx="3"/><rect x="105" y="86" width="11" height="34" rx="3"/></g><rect x="122" y="74" width="11" height="46" rx="3" stroke="${c.accent}"/>` +
      badge(c, 163, 116, 18) +
      `<rect x="155.5" y="114" width="15" height="11" rx="3" fill="${c.accentForeground}"/><path d="M158.5 114v-3a4.5 4.5 0 0 1 9 0v3" stroke="${c.accentForeground}" stroke-width="2"/>`,
  );

export const searchIllustration: Illustration = (c) =>
  draw(
    outline(c, [48, 24, 144, 34], 0, 12) +
      outline(c, [48, 110, 144, 30], 0, 12) +
      solid(c, [40, 64, 160, 40], 12) +
      `<circle cx="62" cy="84" r="9" fill="${c.track}"/>` +
      line(c, 80, 75, 60) +
      line(c, 80, 87, 38) +
      `<g stroke="${c.accent}"><circle cx="152" cy="88" r="23" fill="${c.background}" stroke-width="2.4"/><path d="M169 105l16 16" stroke-width="5"/></g><path d="M145 88h14" stroke="${c.placeholder}" stroke-width="2.4"/>`,
  );

export const settledIllustration: Illustration = (c) =>
  draw(
    outline(c, [42, 34, 156, 86], -8) +
      solid(c, [42, 36, 156, 86]) +
      `<g stroke="${c.placeholder}"><circle cx="120" cy="79" r="20" fill="${c.track}"/><path d="M58 60v-8h8M182 60v-8h-8M58 98v8h8"/></g><path d="M114 71h12M114 78h12M114 71c10 0 10 13 0 13l9 6" stroke="${c.accent}"/>` +
      badge(c, 182, 112, 18) +
      `<path d="M174 112l6 6 11-12" stroke="${c.accentForeground}" stroke-width="2.2"/>`,
  );

export const commentIllustration: Illustration = (c) =>
  draw(
    outline(c, [104, 24, 96, 56], 6) +
      `<path d="M58 44h100a14 14 0 0 1 14 14v40a14 14 0 0 1-14 14H88l-18 18v-18H58a14 14 0 0 1-14-14V58a14 14 0 0 1 14-14z" fill="${c.card}" stroke="${c.trackStrong}"/>` +
      line(c, 62, 62, 78) +
      line(c, 62, 75, 52) +
      line(c, 62, 88, 64) +
      badge(c, 172, 108, 18) +
      `<path d="M172 100v16M164 108h16" stroke="${c.accentForeground}" stroke-width="2.2"/>`,
  );

export const offlineIllustration: Illustration = (c) =>
  draw(
    `<g stroke="${c.placeholder}"><path d="M14 98c26 0 24-26 52-26h14M226 62c-26 0-24 26-48 26h-10"/><path d="M52 124h136" stroke-opacity="0.6" stroke-width="1.2" stroke-dasharray="4 4"/></g>` +
      solid(c, [80, 54, 34, 36], 9) +
      `<path d="M168 54h-14a12 12 0 0 0-12 12v12a12 12 0 0 0 12 12h14z" fill="${c.card}" stroke="${c.trackStrong}"/><path d="M150 64h6M150 80h6" stroke="${c.placeholder}" stroke-width="3"/>` +
      `<g stroke="${c.accent}"><path d="M114 64h12M114 80h12" stroke-width="3"/><path d="M134 36V22M122 40l-8-11M146 40l8-11"/></g>`,
  );
