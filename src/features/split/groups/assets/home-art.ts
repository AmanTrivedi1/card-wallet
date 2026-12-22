import type { CoverArt } from "@/features/split/shared/cover-shades";

export const homeArt: CoverArt = (shades) => `<svg viewBox="0 0 350 145">
<rect width="350" height="145" fill="${shades.sky}"/>
<circle cx="172" cy="34" r="15" fill="${shades.main}"/>
<g fill="${shades.glow}" opacity=".8"><circle cx="136" cy="20" r="1.6"/><circle cx="212" cy="26" r="1.4"/><circle cx="298" cy="34" r="1.6"/><circle cx="110" cy="42" r="1.4"/></g>
<path d="M0 84Q70 34 150 76T350 62V145H0" fill="${shades.farHill}"/>
<path d="M0 98Q90 66 190 104T350 98V145H0" fill="${shades.nearHill}"/>
<path d="M0 92Q90 74 180 116T350 116V145H0" fill="${shades.ground}"/>
<path d="M262 46H274V68H262" fill="${shades.shadow}"/>
<path d="M204 78H284V122H204" fill="${shades.pale}"/>
<path d="M194 80L244 40L294 80" fill="${shades.shadow}"/>
<path d="M236 96H252V122H236" fill="${shades.sky}"/>
<g fill="${shades.main}"><path d="M212 90H228V106H212"/><path d="M260 90H276V106H260"/><circle cx="244" cy="65" r="6"/></g>
<path d="M220 90V106M212 98H228M268 90V106M260 98H276" stroke="${shades.pale}" stroke-width="1.6"/>
<path d="M268 38q-6-6 0-12t2-11" fill="none" stroke="${shades.glow}" stroke-width="2" stroke-linecap="round" opacity=".7"/>
<g fill="${shades.ground}"><circle cx="318" cy="92" r="17"/><path d="M315 92H321V124H315"/></g>
</svg>`;
