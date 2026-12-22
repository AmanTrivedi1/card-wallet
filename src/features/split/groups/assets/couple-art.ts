import type { CoverArt } from "@/features/split/shared/cover-shades";

export const coupleArt: CoverArt = (shades) => `<svg viewBox="0 0 350 145">
<rect width="350" height="145" fill="${shades.sky}"/>
<circle cx="170" cy="58" r="24" fill="${shades.main}"/>
<path d="M0 84Q76 30 150 76T350 66V145H0" fill="${shades.farHill}"/>
<path d="M0 100Q100 70 200 108T350 100V145H0" fill="${shades.nearHill}"/>
<path d="M0 90Q90 76 190 118T350 120V145H0" fill="${shades.ground}"/>
<path d="M243 70Q246 98 262 122M288 58Q284 92 262 122" fill="none" stroke="${shades.glow}" stroke-width="1.6"/>
<path d="M243 70C211 50 217 24 232 24C239 24 243 30 243 34C243 30 247 24 254 24C269 24 275 50 243 70" fill="${shades.pale}"/>
<path d="M288 58C252 35 259 7 275 7C283 7 288 13 288 18C288 13 293 7 301 7C317 7 324 35 288 58" fill="${shades.main}"/>
<path d="M196 32q5-4 9 2q4-6 9-3M112 42q4-3 7 1q3-4 8-3" fill="none" stroke="${shades.glow}" stroke-linecap="round" opacity=".8"/>
</svg>`;
