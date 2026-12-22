import type { CoverArt } from "@/features/split/shared/cover-shades";

export const otherArt: CoverArt = (shades) => `<svg viewBox="0 0 350 145">
<rect width="350" height="145" fill="${shades.sky}"/>
<path d="M0 82Q76 34 160 78T350 62V145H0" fill="${shades.farHill}"/>
<path d="M0 100Q100 70 200 108T350 98V145H0" fill="${shades.nearHill}"/>
<path d="M0 90Q90 76 190 118T350 118V145H0" fill="${shades.ground}"/>
<path d="M0 8Q100 38 200 14T350 14M214 11V34M256 9V52M300 10V28" fill="none" stroke="${shades.glow}" stroke-width="1.5"/>
<g fill="${shades.main}"><path d="M34 17L54 21L41 36M118 23L138 22L130 39"/><rect x="199" y="36" width="30" height="34" rx="11"/><rect x="286" y="30" width="28" height="32" rx="10"/></g>
<g fill="${shades.pale}"><path d="M76 23L96 24L84 40M158 20L177 17L171 34"/><rect x="238" y="54" width="36" height="40" rx="13"/></g>
<path d="M206 33H222V38H206M206 68H222V73H206M247 51H265V56H247M247 92H265V97H247M293 27H307V32H293M293 60H307V65H293" fill="${shades.shadow}"/>
</svg>`;
