import type { CoverArt } from "@/features/split/shared/cover-shades";

export const friendArt: CoverArt = (shades) => `<svg viewBox="0 0 350 145">
<rect width="350" height="145" fill="${shades.sky}"/>
<path d="M0 72Q80 38 170 72T350 58V145H0" fill="${shades.farHill}"/>
<path d="M0 96Q90 68 180 98T350 90V145H0" fill="${shades.nearHill}"/>
<path d="M0 106Q100 82 200 120T350 122V145H0" fill="${shades.ground}"/>
<circle cx="262" cy="76" r="52" fill="${shades.main}" opacity=".3"/>
<path d="M196 150L234.3,107.1" stroke="${shades.deep}" stroke-width="20"/>
<path d="M234.3,107.1L255.4,83.4" stroke="#8a5a3c" stroke-width="13" stroke-linecap="round"/>
<circle cx="255.4" cy="83.4" r="10.5" fill="#8a5a3c" stroke="${shades.ground}" stroke-width="1.2"/>
<path d="M178 62L226.7,70.1" stroke="${shades.main}" stroke-width="20"/>
<path d="M226.7,70.1L253.6,74.6" stroke="#c68a5e" stroke-width="13" stroke-linecap="round"/>
<circle cx="253.6" cy="74.6" r="10.5" fill="#c68a5e" stroke="${shades.ground}" stroke-width="1.2"/>
<path d="M262 -14L262,38.2" stroke="${shades.soft}" stroke-width="20"/>
<path d="M262,38.2L262,67" stroke="#6e4430" stroke-width="13" stroke-linecap="round"/>
<circle cx="262" cy="67" r="10.5" fill="#6e4430" stroke="${shades.ground}" stroke-width="1.2"/>
<path d="M352 70L299.8,73.5" stroke="${shades.main}" stroke-width="20"/>
<path d="M299.8,73.5L271,75.4" stroke="#b57a52" stroke-width="13" stroke-linecap="round"/>
<circle cx="271" cy="75.4" r="10.5" fill="#b57a52" stroke="${shades.ground}" stroke-width="1.2"/>
<path d="M326 152L288.9,107.9" stroke="${shades.pale}" stroke-width="20"/>
<path d="M288.9,107.9L268.4,83.6" stroke="#dba67c" stroke-width="13" stroke-linecap="round"/>
<circle cx="268.4" cy="83.6" r="10.5" fill="#dba67c" stroke="${shades.ground}" stroke-width="1.2"/>
</svg>`;
