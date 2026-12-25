import { cn } from '@/lib/utils';

/**
 * Original hand-built SVG editorial illustrations for Georgian Kitchen AI.
 * No third-party photography is bundled: every dish is drawn in a restrained
 * flat palette (ivory paper, ink, burgundy, olive, ochre).
 */
export type ArtworkVariant =
  | 'hero'
  | 'khinkali'
  | 'khachapuri-round'
  | 'khachapuri-boat'
  | 'lobio'
  | 'chakapuli'
  | 'elarji'
  | 'gebzhalia'
  | 'kubdari'
  | 'chikhirtma'
  | 'churchkhela'
  | 'generic'
  | 'ai';

const C = {
  paper: '#F2EBDD',
  paperDeep: '#E9E0CE',
  cloth: '#E4E6D6',
  clothDeep: '#D5D9C2',
  plate: '#FFFDF7',
  rim: '#DDD3C0',
  ink: '#29251F',
  burgundy: '#803D35',
  burgundyDark: '#5E2A24',
  burgundyLight: '#A25B51',
  olive: '#78815B',
  oliveDark: '#566044',
  oliveLight: '#A9B08F',
  gold: '#D2A053',
  goldDark: '#B07F38',
  goldLight: '#EBD3A3',
  dough: '#F5E7CC',
  doughShade: '#E2CDA6',
  cheese: '#F3D98E',
  yolk: '#E39B3B',
  cream: '#FBF4E4',
  broth: '#E6BE72',
  meat: '#8E5A3C',
  meatDark: '#6C4130',
  bean: '#9A4638',
  herb: '#5F7148',
  herbLight: '#8A9C6B',
  wood: '#C39A6B',
  woodDark: '#9D7549',
  steam: '#B7AE9F',
  shadow: 'rgba(41, 37, 31, 0.10)',
} as const;

const recipeArtwork: Record<string, ArtworkVariant> = {
  khinkali: 'khinkali',
  'imeretian-khachapuri': 'khachapuri-round',
  'adjarian-khachapuri': 'khachapuri-boat',
  lobio: 'lobio',
  chakapuli: 'chakapuli',
  elarji: 'elarji',
  gebzhalia: 'gebzhalia',
  kubdari: 'kubdari',
  chikhirtma: 'chikhirtma',
  churchkhela: 'churchkhela',
};

const regionArtwork: Record<string, ArtworkVariant> = {
  imereti: 'khachapuri-round',
  adjara: 'khachapuri-boat',
  samegrelo: 'elarji',
  svaneti: 'kubdari',
  kakheti: 'chakapuli',
  mtiuleti: 'khinkali',
};

export function artworkForRecipeSlug(slug: string): ArtworkVariant {
  return recipeArtwork[slug] ?? 'generic';
}

export function artworkForRegionSlug(slug: string): ArtworkVariant {
  return regionArtwork[slug] ?? 'generic';
}

/* ------------------------------------------------------------------------- */
/*  Reusable motifs                                                           */
/* ------------------------------------------------------------------------- */

function Steam({ x = 0, y = 0, s = 1 }: { x?: number; y?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={C.steam} strokeWidth="6" strokeLinecap="round">
      <path d="M -28 0 C -44 -28 -10 -42 -24 -74 C -32 -92 -26 -104 -20 -112" />
      <path d="M 6 10 C -10 -20 24 -36 10 -68 C 2 -86 8 -100 14 -108" />
      <path d="M 40 0 C 24 -26 54 -40 42 -70" opacity="0.8" />
    </g>
  );
}

function Sprig({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M 0 0 C 30 -8 70 -10 110 -4" fill="none" stroke={C.herb} strokeWidth="4" strokeLinecap="round" />
      {[14, 34, 54, 74, 92].map((dx, i) => (
        <g key={dx}>
          <ellipse cx={dx + 6} cy={-16} rx="13" ry="6" fill={i % 2 ? C.herb : C.herbLight} transform={`rotate(-32 ${dx + 6} -16)`} />
          <ellipse cx={dx + 8} cy={9} rx="12" ry="5.5" fill={i % 2 ? C.herbLight : C.herb} transform={`rotate(28 ${dx + 8} 9)`} />
        </g>
      ))}
    </g>
  );
}

function KhinkaliShape({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="58" rx="86" ry="18" fill={C.shadow} />
      <path
        d="M -82 22 C -98 -16 -56 -50 -18 -74 C -8 -82 -5 -94 0 -102 C 5 -94 8 -82 18 -74 C 56 -50 98 -16 82 22 C 62 64 -62 64 -82 22 Z"
        fill={C.dough}
        stroke={C.ink}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M -82 22 C -60 56 60 56 82 22" fill="none" stroke={C.doughShade} strokeWidth="8" strokeLinecap="round" opacity="0.75" />
      {[-56, -28, 0, 28, 56].map((px, i) => (
        <path
          key={px}
          d={`M ${px * 0.28} -66 Q ${px * 0.8} -30 ${px} ${14 + Math.abs(px) * 0.12}`}
          fill="none"
          stroke={C.doughShade}
          strokeWidth="4"
          strokeLinecap="round"
          opacity={i === 2 ? 0.45 : 0.9}
        />
      ))}
      <path d="M -50 -22 C -36 -44 -22 -56 -10 -68" fill="none" stroke={C.cream} strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="0" cy="-104" rx="14" ry="9" fill={C.dough} stroke={C.ink} strokeWidth="3.5" />
      <path d="M -6 -106 C -1 -112 5 -110 7 -103" fill="none" stroke={C.doughShade} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Plate({ cx = 400, cy = 400, rx = 300, ry = 150 }: { cx?: number; cy?: number; rx?: number; ry?: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 16} rx={rx} ry={ry} fill={C.shadow} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.plate} stroke={C.rim} strokeWidth="4" />
      <ellipse cx={cx} cy={cy} rx={rx * 0.78} ry={ry * 0.78} fill="none" stroke={C.rim} strokeWidth="2.5" opacity="0.8" />
    </g>
  );
}

function Board({ cx = 400, cy = 360, rx = 290, ry = 160 }: { cx?: number; cy?: number; rx?: number; ry?: number }) {
  return (
    <g>
      <rect x={cx - rx - 46} y={cy - 26} width="52" height="52" rx="18" fill={C.woodDark} />
      <ellipse cx={cx} cy={cy + 16} rx={rx} ry={ry} fill={C.shadow} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.wood} stroke={C.woodDark} strokeWidth="5" />
      <ellipse cx={cx} cy={cy} rx={rx * 0.86} ry={ry * 0.84} fill="none" stroke={C.woodDark} strokeWidth="2.5" opacity="0.5" />
    </g>
  );
}

function Background({ tone = 'paper' }: { tone?: 'paper' | 'cloth' | 'olive' }) {
  if (tone === 'olive') {
    return (
      <g>
        <rect width="800" height="600" fill={C.cloth} />
        <circle cx="640" cy="130" r="170" fill={C.clothDeep} />
        <circle cx="120" cy="520" r="150" fill={C.clothDeep} opacity="0.7" />
      </g>
    );
  }
  if (tone === 'cloth') {
    return (
      <g>
        <rect width="800" height="600" fill={C.cloth} />
        <path d="M 0 480 C 200 430 600 560 800 470 L 800 600 L 0 600 Z" fill={C.clothDeep} />
      </g>
    );
  }
  return (
    <g>
      <rect width="800" height="600" fill={C.paper} />
      <circle cx="690" cy="110" r="120" fill={C.paperDeep} />
      <circle cx="80" cy="520" r="90" fill={C.paperDeep} opacity="0.8" />
    </g>
  );
}

/* ------------------------------------------------------------------------- */
/*  Dish scenes                                                               */
/* ------------------------------------------------------------------------- */

function sceneKhinkali() {
  return (
    <>
      <Background tone="cloth" />
      <Plate cx={400} cy={400} rx={310} ry={158} />
      <Steam x={400} y={210} s={1.15} />
      <KhinkaliShape x={285} y={368} s={0.92} rot={-8} />
      <KhinkaliShape x={515} y={368} s={0.92} rot={8} />
      <KhinkaliShape x={400} y={320} s={1.04} />
      <KhinkaliShape x={232} y={430} s={0.72} rot={-18} />
      <KhinkaliShape x={568} y={430} s={0.72} rot={18} />
      <Sprig x={96} y={520} s={1} rot={-12} />
      <Sprig x={706} y={108} s={0.8} rot={160} />
    </>
  );
}

function sceneKhachapuriRound() {
  return (
    <>
      <Background tone="paper" />
      <rect x="0" y="470" width="800" height="130" fill={C.cloth} />
      <ellipse cx="400" cy="360" rx="248" ry="200" fill={C.shadow} />
      <ellipse cx="400" cy="336" rx="244" ry="204" fill={C.gold} stroke={C.goldDark} strokeWidth="7" />
      <ellipse cx="400" cy="336" rx="210" ry="174" fill="none" stroke={C.goldLight} strokeWidth="5" opacity="0.7" />
      <path
        d="M 240 340 C 250 250 330 214 400 214 C 470 214 552 252 560 340 C 548 420 470 456 400 456 C 330 456 250 420 240 340 Z"
        fill={C.cheese}
      />
      {[
        [320, 310, 44, 30],
        [452, 296, 52, 34],
        [392, 384, 48, 30],
        [496, 380, 34, 24],
        [292, 386, 32, 22],
      ].map(([cx, cy, rx, ry], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={C.cream} opacity={i % 2 ? 0.65 : 0.45} />
      ))}
      <ellipse cx="400" cy="336" rx="36" ry="26" fill={C.yolk} />
      <ellipse cx="390" cy="328" rx="12" ry="7" fill={C.goldLight} opacity="0.9" />
      <g transform="translate(400 336)">
        {[0, 45, 90, 135].map((deg) => (
          <line key={deg} x1="0" y1="0" x2="228" y2="0" stroke={C.goldDark} strokeWidth="3" opacity="0.45" transform={`rotate(${deg})`} />
        ))}
        <circle cx="0" cy="0" r="8" fill={C.goldDark} opacity="0.6" />
      </g>
      <Sprig x={82} y={520} s={0.95} rot={-6} />
      <Sprig x={640} y={150} s={0.8} rot={168} />
    </>
  );
}

function sceneKhachapuriBoat() {
  return (
    <>
      <Background tone="olive" />
      <ellipse cx="400" cy="420" rx="270" ry="70" fill={C.shadow} />
      <path
        d="M 92 350 C 220 214 580 214 708 350 C 590 486 210 486 92 350 Z"
        fill={C.gold}
        stroke={C.goldDark}
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M 150 350 C 258 256 542 256 650 350 C 552 440 248 440 150 350 Z"
        fill={C.cheese}
      />
      {[
        [280, 330, 56, 30],
        [510, 322, 60, 30],
        [360, 386, 54, 26],
        [470, 384, 48, 22],
      ].map(([cx, cy, rx, ry], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={C.cream} opacity={i % 2 ? 0.6 : 0.42} />
      ))}
      {/* egg yolk */}
      <ellipse cx="400" cy="340" rx="58" ry="44" fill={C.cream} />
      <ellipse cx="400" cy="340" rx="42" ry="33" fill={C.yolk} />
      <ellipse cx="388" cy="328" rx="14" ry="8" fill={C.goldLight} opacity="0.95" />
      {/* butter cube */}
      <g transform="translate(400 296) rotate(-8)">
        <rect x="-24" y="-20" width="48" height="40" rx="5" fill={C.goldLight} stroke={C.goldDark} strokeWidth="3" />
        <rect x="-24" y="-20" width="48" height="14" rx="5" fill={C.cream} />
      </g>
      {/* crust shine */}
      <path d="M 150 336 C 250 236 550 236 650 336" fill="none" stroke={C.goldLight} strokeWidth="5" strokeLinecap="round" opacity="0.75" />
      <Steam x={400} y={200} s={1.05} />
      <Sprig x={640} y={512} s={0.9} rot={-160} />
    </>
  );
}

function sceneLobio() {
  return (
    <>
      <Background tone="paper" />
      <rect x="0" y="490" width="800" height="110" fill={C.cloth} />
      <ellipse cx="400" cy="500" rx="230" ry="40" fill={C.shadow} />
      {/* clay pot */}
      <path d="M 196 300 C 180 420 240 500 400 500 C 560 500 620 420 604 300 Z" fill={C.burgundy} />
      <path d="M 222 330 C 214 410 252 468 330 482" fill="none" stroke={C.burgundyLight} strokeWidth="14" strokeLinecap="round" opacity="0.45" />
      {/* pot handles */}
      <path d="M 196 336 C 150 330 146 396 190 398" fill="none" stroke={C.burgundyDark} strokeWidth="20" strokeLinecap="round" />
      <path d="M 604 336 C 650 330 654 396 610 398" fill="none" stroke={C.burgundyDark} strokeWidth="20" strokeLinecap="round" />
      <ellipse cx="400" cy="300" rx="204" ry="68" fill={C.burgundyDark} />
      <ellipse cx="400" cy="304" rx="176" ry="54" fill={C.bean} />
      <ellipse cx="400" cy="308" rx="150" ry="42" fill="#B25443" opacity="0.8" />
      {[
        [300, 300], [340, 318], [386, 294], [430, 316], [470, 298], [352, 288], [412, 328], [488, 320], [270, 316], [318, 330], [456, 284], [396, 312],
      ].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx="15" ry="9.5" fill={C.bean} stroke={C.burgundyDark} strokeWidth="2" transform={`rotate(${(i * 37) % 60 - 30} ${cx} ${cy})`} />
      ))}
      {/* herb garnish */}
      <Sprig x={330} y={292} s={0.8} rot={-22} />
      <Sprig x={420} y={296} s={0.7} rot={-160} />
      {/* wooden spoon */}
      <g transform="translate(570 250) rotate(34)">
        <rect x="-8" y="0" width="16" height="190" rx="8" fill={C.woodDark} />
        <ellipse cx="0" cy="-16" rx="30" ry="42" fill={C.wood} stroke={C.woodDark} strokeWidth="4" />
        <ellipse cx="0" cy="-14" rx="17" ry="26" fill={C.bean} opacity="0.65" />
      </g>
      <Steam x={400} y={226} s={1.1} />
    </>
  );
}

function sceneChakapuli() {
  return (
    <>
      <Background tone="olive" />
      {/* wine glass */}
      <g transform="translate(652 180)">
        <path d="M -34 -84 C -40 -20 -22 22 0 26 C 22 22 40 -20 34 -84 Z" fill={C.cream} stroke={C.rim} strokeWidth="4" opacity="0.96" />
        <path d="M -30 -34 C -18 -24 18 -24 30 -34 C 24 -4 12 14 0 18 C -12 14 -24 -4 -30 -34 Z" fill={C.goldLight} opacity="0.85" />
        <line x1="0" y1="26" x2="0" y2="112" stroke={C.rim} strokeWidth="6" strokeLinecap="round" />
        <ellipse cx="0" cy="116" rx="44" ry="11" fill={C.plate} stroke={C.rim} strokeWidth="4" />
      </g>
      {/* pan / shallow dish */}
      <ellipse cx="360" cy="436" rx="300" ry="86" fill={C.shadow} />
      <ellipse cx="360" cy="416" rx="296" ry="92" fill={C.ink} />
      <ellipse cx="360" cy="408" rx="270" ry="78" fill={C.oliveDark} />
      <ellipse cx="360" cy="410" rx="236" ry="62" fill={C.broth} />
      {/* lamb pieces */}
      {[
        [246, 400, 0.9, -12], [340, 380, 1, 6], [452, 402, 0.95, 14], [300, 434, 0.8, 4], [412, 440, 0.85, -8], [500, 372, 0.72, 22],
      ].map(([x, y, s, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
          <rect x="-36" y="-24" width="72" height="48" rx="16" fill={C.meat} stroke={C.meatDark} strokeWidth="3" />
          <path d="M -20 -8 C -4 -16 10 -6 20 -10" fill="none" stroke={C.meatDark} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="-8" cy="8" rx="12" ry="6" fill={C.meatDark} opacity="0.45" />
        </g>
      ))}
      {/* herbs & sour plums */}
      {[
        [280, 388, 0.62, -30], [392, 372, 0.6, -150], [470, 428, 0.56, -20], [330, 420, 0.5, 160],
      ].map(([x, y, s, rot], i) => (
        <Sprig key={i} x={x} y={y} s={s} rot={rot} />
      ))}
      <circle cx="372" cy="416" r="12" fill={C.oliveLight} />
      <circle cx="264" cy="424" r="10" fill={C.oliveLight} />
      <circle cx="520" cy="418" r="11" fill={C.oliveLight} />
      <Steam x={350} y={300} s={1.2} />
    </>
  );
}

function sceneElarji() {
  return (
    <>
      <Background tone="paper" />
      <rect x="0" y="470" width="800" height="130" fill={C.cloth} />
      <ellipse cx="390" cy="500" rx="220" ry="36" fill={C.shadow} />
      {/* bowl */}
      <path d="M 168 328 C 176 448 260 502 390 502 C 520 502 604 448 612 328 Z" fill={C.olive} />
      <path d="M 196 356 C 208 436 268 474 340 482" fill="none" stroke={C.oliveLight} strokeWidth="12" strokeLinecap="round" opacity="0.55" />
      <ellipse cx="390" cy="328" rx="222" ry="72" fill={C.oliveDark} />
      {/* elarji mound */}
      <ellipse cx="390" cy="322" rx="190" ry="58" fill="#E8C784" />
      <path d="M 228 318 C 250 250 330 236 390 236 C 450 236 530 250 552 318 C 520 362 440 380 390 380 C 340 380 260 362 228 318 Z" fill="#F0D596" />
      <path d="M 286 290 C 318 258 372 252 418 262" fill="none" stroke={C.cream} strokeWidth="9" strokeLinecap="round" opacity="0.8" />
      <ellipse cx="330" cy="328" rx="36" ry="16" fill={C.cheese} opacity="0.9" />
      <ellipse cx="446" cy="344" rx="40" ry="15" fill={C.cheese} opacity="0.8" />
      {/* stretchy cheese to the spoon */}
      <path d="M 440 300 C 486 262 530 240 576 214" fill="none" stroke={C.cheese} strokeWidth="22" strokeLinecap="round" />
      <path d="M 446 300 C 490 266 534 242 578 218" fill="none" stroke={C.cream} strokeWidth="7" strokeLinecap="round" opacity="0.85" />
      <path d="M 470 286 C 474 312 468 332 452 350" fill="none" stroke={C.cheese} strokeWidth="8" strokeLinecap="round" opacity="0.85" />
      <g transform="translate(590 196) rotate(-26)">
        <rect x="-6" y="0" width="14" height="90" rx="7" fill={C.woodDark} />
        <ellipse cx="1" cy="-10" rx="34" ry="22" fill={C.wood} stroke={C.woodDark} strokeWidth="4" />
        <ellipse cx="-4" cy="-12" rx="20" ry="11" fill={C.cheese} />
      </g>
      <Steam x={380} y={196} s={0.95} />
      <Sprig x={120} y={528} s={0.8} rot={-10} />
    </>
  );
}

function sceneGebzhalia() {
  return (
    <>
      <Background tone="olive" />
      <Plate cx={400} cy={392} rx={300} ry={150} />
      <ellipse cx="400" cy="390" rx="212" ry="92" fill={C.oliveLight} opacity="0.35" />
      {/* cheese rolls */}
      {[
        [300, 360, -18], [400, 332, -6], [492, 372, 10],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <ellipse cx="0" cy="34" rx="88" ry="18" fill={C.shadow} />
          <rect x="-94" y="-30" width="188" height="62" rx="31" fill={C.plate} stroke={C.rim} strokeWidth="4" />
          <path d="M -70 -14 C -20 -24 40 -24 84 -10" fill="none" stroke={C.cream} strokeWidth="7" strokeLinecap="round" opacity="0.9" />
          <ellipse cx="80" cy="2" rx="11" ry="20" fill={C.cheese} stroke={C.rim} strokeWidth="2.5" />
        </g>
      ))}
      <Sprig x={230} y={430} s={0.62} rot={-24} />
      <Sprig x={506} y={436} s={0.62} rot={-156} />
      <Sprig x={390} y={300} s={0.55} rot={-12} />
      <circle cx="278" cy="440" r="5" fill={C.burgundy} />
      <circle cx="530" cy="426" r="4.5" fill={C.burgundy} />
      <circle cx="420" cy="402" r="4" fill={C.burgundy} />
    </>
  );
}

function sceneKubdari() {
  return (
    <>
      <Background tone="paper" />
      <Board cx={400} cy={356} rx={282} ry={164} />
      {/* pie with a slice cut out */}
      <ellipse cx="400" cy="360" rx="180" ry="112" fill={C.shadow} />
      <path
        d="M 400 360 L 252 300 A 180 112 0 1 1 288 436 Z"
        fill={C.gold}
        stroke={C.goldDark}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M 300 300 C 340 254 470 250 528 312" fill="none" stroke={C.goldLight} strokeWidth="6" strokeLinecap="round" opacity="0.8" />
      {/* exposed filling in the cut corner */}
      <path d="M 400 360 L 268 306 A 150 86 0 0 1 300 420 Z" fill={C.meatDark} />
      {[
        [316, 344], [344, 360], [326, 380], [364, 340], [352, 388], [376, 368],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="7" fill={i % 2 ? C.meat : C.burgundyLight} opacity="0.9" />
      ))}
      {/* scored crust */}
      <path d="M 400 360 L 540 250 M 400 360 L 566 344 M 400 360 L 456 452" stroke={C.goldDark} strokeWidth="3" opacity="0.35" />
      {/* cut slice lying in front */}
      <g transform="translate(566 446) rotate(18)">
        <path d="M -64 0 L 42 -34 L 66 6 Z" fill={C.gold} stroke={C.goldDark} strokeWidth="5" strokeLinejoin="round" />
        <path d="M -44 -2 L 38 -28 L 52 0 Z" fill={C.meatDark} />
      </g>
      <Sprig x={96} y={520} s={0.9} rot={-8} />
      <Sprig x={682} y={140} s={0.75} rot={166} />
    </>
  );
}

function sceneChikhirtma() {
  return (
    <>
      <Background tone="paper" />
      <rect x="0" y="480" width="800" height="120" fill={C.cloth} />
      <ellipse cx="400" cy="500" rx="220" ry="34" fill={C.shadow} />
      {/* bowl */}
      <path d="M 172 322 C 184 446 268 502 400 502 C 532 502 616 446 628 322 Z" fill={C.plate} stroke={C.rim} strokeWidth="5" />
      <path d="M 250 450 C 300 474 500 474 550 450" fill="none" stroke={C.rim} strokeWidth="4" opacity="0.8" />
      <ellipse cx="400" cy="322" rx="228" ry="70" fill={C.plate} stroke={C.rim} strokeWidth="5" />
      <ellipse cx="400" cy="324" rx="202" ry="56" fill={C.broth} />
      <ellipse cx="400" cy="330" rx="170" ry="42" fill="#EDCB84" />
      {/* chicken pieces + egg ribbons + herbs */}
      {[
        [318, 322, 0.72, -10], [462, 334, 0.68, 12],
      ].map(([x, y, s, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
          <rect x="-44" y="-24" width="88" height="48" rx="18" fill={C.cream} stroke={C.doughShade} strokeWidth="4" />
          <path d="M -22 -4 C -4 6 14 -6 28 2" fill="none" stroke={C.doughShade} strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      {[
        [372, 310, 0.5, -20], [420, 350, 0.5, 160], [500, 316, 0.42, -160],
      ].map(([x, y, s, rot], i) => (
        <Sprig key={i} x={x} y={y} s={s} rot={rot} />
      ))}
      <path d="M 350 344 C 368 330 386 350 404 336" fill="none" stroke={C.yolk} strokeWidth="5" strokeLinecap="round" />
      <path d="M 436 314 C 450 302 462 318 478 306" fill="none" stroke={C.yolk} strokeWidth="4.5" strokeLinecap="round" />
      {/* spoon */}
      <g transform="translate(628 236) rotate(32)">
        <rect x="-8" y="0" width="16" height="150" rx="8" fill={C.woodDark} />
        <ellipse cx="0" cy="-14" rx="28" ry="38" fill={C.wood} stroke={C.woodDark} strokeWidth="4" />
      </g>
      <Steam x={400} y={232} s={1.1} />
    </>
  );
}

function sceneChurchkhela() {
  return (
    <>
      <Background tone="olive" />
      <ellipse cx="400" cy="520" rx="300" ry="40" fill={C.shadow} />
      {/* linen */}
      <path d="M 80 470 L 720 470 L 700 540 L 100 540 Z" fill={C.cream} />
      <path d="M 120 490 L 680 490" stroke={C.rim} strokeWidth="3" strokeDasharray="10 10" />
      {/* whole churchkhela */}
      {[
        [230, 250, -8], [356, 222, -2], [486, 232, 6],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <line x1="0" y1="-92" x2="0" y2="84" stroke={C.cream} strokeWidth="6" strokeLinecap="round" />
          <rect x="-38" y="-64" width="76" height="222" rx="36" fill={C.burgundy} />
          <path d="M -26 -40 C -36 0 -34 70 -24 110" fill="none" stroke={C.burgundyLight} strokeWidth="9" strokeLinecap="round" opacity="0.5" />
          {[-34, -4, 28, 60, 92, 120].map((cy) => (
            <path key={cy} d={`M -36 ${cy} C -12 ${cy + 10} 12 ${cy + 10} 36 ${cy}`} fill="none" stroke={C.burgundyDark} strokeWidth="4" opacity="0.55" />
          ))}
          <path d="M -30 -50 C -30 -72 30 -72 30 -50" fill="none" stroke={C.burgundyDark} strokeWidth="5" opacity="0.6" />
          <path d="M -30 142 C -30 164 30 164 30 142" fill="none" stroke={C.burgundyDark} strokeWidth="5" opacity="0.6" />
        </g>
      ))}
      {/* cut piece showing walnut */}
      <g transform="translate(622 396) rotate(72)">
        <rect x="-36" y="-78" width="72" height="156" rx="34" fill={C.burgundy} />
        <ellipse cx="0" cy="-8" rx="24" ry="52" fill={C.goldLight} />
        <path d="M 0 -58 C 10 -30 10 12 0 44 M -16 -40 C -4 -20 -4 14 -16 34 M 16 -36 C 6 -16 6 16 16 30" fill="none" stroke={C.woodDark} strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <Sprig x={620} y={150} s={0.72} rot={170} />
    </>
  );
}

function sceneGeneric() {
  return (
    <>
      <Background tone="paper" />
      <rect x="0" y="440" width="800" height="160" fill={C.cloth} />
      <Plate cx={392} cy={392} rx={290} ry={148} />
      {/* bread */}
      <ellipse cx="340" cy="372" rx="124" ry="84" fill={C.gold} stroke={C.goldDark} strokeWidth="6" />
      <ellipse cx="340" cy="366" rx="88" ry="56" fill={C.cheese} opacity="0.9" />
      {/* small bowl of herbs */}
      <g transform="translate(532 352)">
        <path d="M -74 6 C -66 60 -38 82 0 82 C 38 82 66 60 74 6 Z" fill={C.plate} stroke={C.rim} strokeWidth="5" />
        <ellipse cx="0" cy="6" rx="74" ry="24" fill={C.oliveLight} />
        <Sprig x={-46} y={4} s={0.44} rot={-24} />
        <Sprig x={-10} y={10} s={0.42} rot={160} />
        <circle cx="26" cy="4" r="10" fill={C.burgundy} />
        <circle cx="-22" cy="-2" r="8" fill={C.gold} />
      </g>
      <Sprig x={92} y={514} s={1} rot={-10} />
      <Sprig x={700} y={128} s={0.8} rot={168} />
      <Steam x={358} y={246} s={0.9} />
    </>
  );
}

function sceneHero() {
  return (
    <>
      <rect width="800" height="600" fill={C.paper} />
      {/* editorial arch */}
      <circle cx="536" cy="292" r="236" fill={C.cloth} />
      <circle cx="536" cy="292" r="212" fill="none" stroke={C.clothDeep} strokeWidth="3" />
      <circle cx="150" cy="132" r="38" fill={C.burgundy} />
      <path d="M 64 64 H 190" stroke={C.ink} strokeWidth="3" />
      <path d="M 64 78 H 136" stroke={C.ink} strokeWidth="3" />
      {/* khachapuri boat on the right */}
      <g transform="translate(560 300) scale(0.82)">
        <ellipse cx="0" cy="96" rx="232" ry="46" fill={C.shadow} />
        <path d="M -236 28 C -140 -84 140 -84 236 28 C 146 130 -146 130 -236 28 Z" fill={C.gold} stroke={C.goldDark} strokeWidth="7" strokeLinejoin="round" />
        <path d="M -188 28 C -104 -48 104 -48 188 28 C 110 98 -110 98 -188 28 Z" fill={C.cheese} />
        <ellipse cx="-90" cy="18" rx="44" ry="22" fill={C.cream} opacity="0.55" />
        <ellipse cx="92" cy="16" rx="46" ry="22" fill={C.cream} opacity="0.5" />
        <ellipse cx="0" cy="22" rx="46" ry="36" fill={C.cream} />
        <ellipse cx="0" cy="22" rx="34" ry="26" fill={C.yolk} />
        <ellipse cx="-10" cy="12" rx="11" ry="6" fill={C.goldLight} />
        <g transform="translate(0 -17) rotate(-8)">
          <rect x="-19" y="-16" width="38" height="32" rx="4" fill={C.goldLight} stroke={C.goldDark} strokeWidth="3" />
          <rect x="-19" y="-16" width="38" height="11" rx="4" fill={C.cream} />
        </g>
        <path d="M -190 16 C -100 -64 100 -64 190 16" fill="none" stroke={C.goldLight} strokeWidth="5" strokeLinecap="round" opacity="0.75" />
      </g>
      {/* plate with khinkali bottom-left */}
      <g transform="translate(-20 30)">
        <Plate cx={296} cy={432} rx={268} ry={122} />
        <KhinkaliShape x={230} y={410} s={0.78} rot={-8} />
        <KhinkaliShape x={372} y={420} s={0.78} rot={8} />
        <KhinkaliShape x={300} y={364} s={0.9} />
      </g>
      <Steam x={540} y={236} s={0.8} />
      <Steam x={300} y={282} s={0.72} />
      {/* herbs and pepper */}
      <Sprig x={70} y={560} s={1.05} rot={-14} />
      <Sprig x={700} y={560} s={0.86} rot={-166} />
      {[
        [690, 470], [712, 486], [676, 492], [700, 506], [728, 466],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="4.5" fill={C.ink} opacity="0.75" />
      ))}
    </>
  );
}

function sceneAi() {
  return (
    <>
      <rect width="800" height="600" fill={C.burgundy} />
      <circle cx="660" cy="120" r="170" fill={C.burgundyDark} opacity="0.55" />
      <circle cx="120" cy="500" r="150" fill={C.burgundyDark} opacity="0.45" />
      {/* plate with dome */}
      <ellipse cx="400" cy="452" rx="236" ry="62" fill={C.burgundyDark} opacity="0.8" />
      <ellipse cx="400" cy="430" rx="224" ry="56" fill={C.cream} />
      <ellipse cx="400" cy="424" rx="182" ry="40" fill={C.dough} />
      <path d="M 250 404 C 250 260 550 260 550 404 Z" fill={C.cream} opacity="0.16" />
      <path d="M 250 404 C 250 260 550 260 550 404" fill="none" stroke={C.cream} strokeWidth="6" strokeLinecap="round" />
      <circle cx="400" cy="286" r="20" fill={C.goldLight} />
      {/* sparkles */}
      {[
        [188, 168, 30], [612, 196, 24], [260, 104, 16], [668, 330, 16], [120, 320, 14],
      ].map(([x, y, r], i) => (
        <path
          key={i}
          d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`}
          fill={C.goldLight}
        />
      ))}
      <Steam x={400} y={226} s={0.9} />
    </>
  );
}

const SCENES: Record<ArtworkVariant, () => JSX.Element> = {
  hero: sceneHero,
  khinkali: sceneKhinkali,
  'khachapuri-round': sceneKhachapuriRound,
  'khachapuri-boat': sceneKhachapuriBoat,
  lobio: sceneLobio,
  chakapuli: sceneChakapuli,
  elarji: sceneElarji,
  gebzhalia: sceneGebzhalia,
  kubdari: sceneKubdari,
  chikhirtma: sceneChikhirtma,
  churchkhela: sceneChurchkhela,
  generic: sceneGeneric,
  ai: sceneAi,
};

export interface FoodArtworkProps {
  variant?: ArtworkVariant;
  className?: string;
  /** Accessible name. When omitted the artwork is treated as decorative. */
  title?: string;
}

/** Editorial SVG illustration. Fills its container and crops like a photo. */
export function FoodArtwork({ variant = 'generic', className, title }: FoodArtworkProps) {
  const Scene = SCENES[variant] ?? SCENES.generic;
  return (
    <svg
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className={cn('block h-full w-full', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <Scene />
    </svg>
  );
}

export default FoodArtwork;
