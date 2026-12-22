import type { CoverArt } from "@/features/split/shared/cover-shades";

export const tripArt: CoverArt = (shades) => `<svg viewBox="0 0 350 145">
<rect width="350" height="145" fill="${shades.sky}"/>
<circle cx="256" cy="55" r="35" fill="${shades.main}"/>
<path d="M0 79Q58 13 113 61T233 78L350 63V145H0" fill="${shades.farHill}"/>
<path d="M0 82H350V145H0" fill="${shades.nearHill}"/>
<path d="M0 69Q70 41 173 99Q259 140 350 90V145H0" fill="${shades.shadow}"/>
<path d="M0 77Q79 52 182 111T350 113V145H0" fill="${shades.ground}"/>
<g fill="none" stroke="${shades.glow}" stroke-linecap="round" opacity=".8">
<path d="M223 87h68m-58 6h47m-30 6h25m-40 6h20M180 33q6-4 11 2q5-7 11-4M153 45q3-3 7 1q2-4 8-3"/>
</g>
<g fill="${shades.ground}">
<path d="M337 124Q306 80 320 28Q314 92 348 119M320 29Q288 0 263 37Q296 17 320 29Q283 27 277 66Q301 34 320 29Q297 55 310 75Q308 49 320 29Q339 57 369 60Q354 33 320 29Q336 21 370 32Q341 3 320 29Q310 4 282 0Q304 13 320 29"/>
</g>
</svg>`;
