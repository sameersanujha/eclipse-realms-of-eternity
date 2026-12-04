// ============================================================================
// ECLIPSE — hero-select artwork
// Vector concept art for the character-selection screen: per-class palettes,
// silhouettes, weapons and the cinematic eclipse-kingdom backdrop.
// Drop assets/characters/<id>/portrait.png next to the game to override a
// figure with painted art; see assets/README.md for the manifest.
// ============================================================================

export const TAGS = {
  mage: ['Arcane', 'Area Damage', 'Fragile'],
  druid: ['Nature', 'Support', 'Adaptive'],
  soldier: ['Melee', 'Tank', 'Simple'],
  skeleton: ['Melee', 'Lucky', 'Unbreakable'],
  necromancer: ['Magic', 'Summons', 'Dark'],
  demon: ['Melee', 'Brute', 'Fearless'],
  spearman: ['Melee', 'Reach', 'Tactical'],
  archer: ['Ranged', 'Hunter', 'Precision'],
  healer: ['Support', 'Holy', 'Sustain'],
  assassin: ['Melee', 'Stealth', 'Burst'],
  paladin: ['Melee', 'Tank', 'Holy'],
  warlock: ['Magic', 'Ranged', 'Risk'],
  monk: ['Melee', 'Speed', 'Complex'],
  immortal: ['Secret', 'All', 'Impossible'],
};

// ---- per-class art direction: weapon, headgear, silhouette -----------------
export const ART = {
  mage: { weapon: 'staff', head: 'hood', robe: true, accent: '#8fd4ff' },
  druid: { weapon: 'staffwood', head: 'hood', robe: true, accent: '#9be36a' },
  soldier: { weapon: 'shield', head: 'helm', accent: '#e8d08a' },
  skeleton: { weapon: 'spear', head: 'skull', accent: '#e0dcc0' },
  necromancer: { weapon: 'scythe', head: 'hood', robe: true, accent: '#c48bff' },
  demon: { weapon: 'greatsword', head: 'horns', accent: '#ff8050' },
  spearman: { weapon: 'spear', head: 'helm', accent: '#e0c27a' },
  archer: { weapon: 'bow', head: 'hood', accent: '#b7e08a' },
  healer: { weapon: 'holystaff', head: 'circlet', robe: true, accent: '#ffe9a8' },
  assassin: { weapon: 'daggers', head: 'hood', accent: '#e0588a' },
  paladin: { weapon: 'swordshield', head: 'helm', accent: '#f3e2a4' },
  warlock: { weapon: 'orb', head: 'hood', robe: true, accent: '#b08ae0' },
  monk: { weapon: 'fists', head: 'bald', accent: '#f0b27a' },
  immortal: { weapon: 'divine', head: 'crown', divine: true, accent: '#ffe9a8' },
};

// ============================ SVG ART ======================================
const WEAPONS = {
  staff: (a, acc) => `
    <g class="w-staff">
      <path d="M236 96 L214 452" stroke="#241f2e" stroke-width="7" stroke-linecap="round"/>
      <path d="M236 96 L214 452" stroke="${acc}" stroke-opacity=".35" stroke-width="1.6"/>
      <circle cx="242" cy="86" r="20" fill="none" stroke="${acc}" stroke-opacity=".85" stroke-width="2"/>
      <circle cx="242" cy="86" r="9" fill="${acc}" opacity=".85"/>
      <circle cx="242" cy="86" r="30" fill="none" stroke="${acc}" stroke-opacity=".25"/>
      <path d="M222 66 q20 -18 40 0" fill="none" stroke="${acc}" stroke-opacity=".5" stroke-width="1.4"/>
    </g>`,
  staffwood: (a, acc) => `
    <g>
      <path d="M232 108 L212 452" stroke="#2a2418" stroke-width="8" stroke-linecap="round"/>
      <path d="M234 104 q-18 -26 2 -40 q20 -16 10 -34" fill="none" stroke="${acc}" stroke-opacity=".65" stroke-width="2.4"/>
      <path d="M232 92 q-14 -18 -6 -30 M238 96 q16 -18 8 -32" fill="none" stroke="${acc}" stroke-opacity=".4" stroke-width="1.4"/>
      <circle cx="242" cy="62" r="7" fill="${acc}" opacity=".8"/>
    </g>`,
  holystaff: (a, acc) => `
    <g>
      <path d="M236 110 L214 452" stroke="#2a2618" stroke-width="7" stroke-linecap="round"/>
      <path d="M236 110 L214 452" stroke="${acc}" stroke-opacity=".4" stroke-width="1.4"/>
      <circle cx="238" cy="82" r="26" fill="none" stroke="${acc}" stroke-opacity=".9" stroke-width="2.4"/>
      <circle cx="238" cy="82" r="34" fill="none" stroke="${acc}" stroke-opacity=".3"/>
      <path d="M238 58 L238 106 M214 82 L262 82" stroke="${acc}" stroke-opacity=".75" stroke-width="2"/>
      <g class="spark" opacity=".9">
        <circle cx="272" cy="54" r="2.4" fill="${acc}"/><circle cx="204" cy="120" r="1.8" fill="${acc}"/>
        <circle cx="264" cy="124" r="1.5" fill="${acc}"/>
      </g>
    </g>`,
  greatsword: (a, acc) => `
    <g>
      <path d="M96 452 L214 100" stroke="#1d1720" stroke-width="13" stroke-linecap="round"/>
      <path d="M214 100 L214 60 L244 100 L214 176 Z" fill="#241b22" stroke="${acc}" stroke-opacity=".55" stroke-width="1.6"/>
      <path d="M110 300 L196 268" stroke="${acc}" stroke-opacity=".35" stroke-width="3"/>
      <path d="M128 258 L206 232" stroke="${acc}" stroke-opacity=".2" stroke-width="2"/>
      <path d="M170 322 L164 340" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>
    </g>`,
  swordshield: (a, acc) => `
    <g>
      <path d="M108 452 L216 104" stroke="#1d1b22" stroke-width="11" stroke-linecap="round"/>
      <path d="M216 104 L232 84 L228 132 L206 128 Z" fill="#2a2620" stroke="${acc}" stroke-opacity=".6" stroke-width="1.4"/>
      <path d="M62 208 q56 -26 112 -4 q-6 96 -56 138 q-50 -42 -56 -134 z" fill="#161520" stroke="${acc}" stroke-opacity=".55" stroke-width="2"/>
      <path d="M118 218 q0 60 -18 92" stroke="${acc}" stroke-opacity=".35" stroke-width="1.4"/>
      <circle cx="118" cy="256" r="12" fill="none" stroke="${acc}" stroke-opacity=".5"/>
    </g>`,
  spear: (a, acc) => `
    <g>
      <path d="M84 452 L228 96" stroke="#241f1a" stroke-width="7" stroke-linecap="round"/>
      <path d="M228 96 L236 44 L252 96 L232 112 Z" fill="#2a2621" stroke="${acc}" stroke-opacity=".7" stroke-width="1.6"/>
      <path d="M120 356 L182 336" stroke="${acc}" stroke-opacity=".3" stroke-width="2"/>
      <path d="M220 108 q22 -6 40 4" fill="none" stroke="${acc}" stroke-opacity=".35" stroke-width="1.4"/>
    </g>`,
  bow: (a, acc) => `
    <g>
      <path d="M232 92 q46 116 -14 232 q-16 -124 14 -232 z" fill="none" stroke="#231f26" stroke-width="9" stroke-linecap="round"/>
      <path d="M232 92 q46 116 -14 232 q-16 -124 14 -232 z" fill="none" stroke="${acc}" stroke-opacity=".45" stroke-width="1.6"/>
      <path d="M226 96 q22 112 -6 224" fill="none" stroke="${acc}" stroke-opacity=".6" stroke-width="1.2"/>
      <path d="M120 206 L246 208" stroke="${acc}" stroke-opacity=".55" stroke-width="2"/>
      <path d="M246 208 L228 198 M246 208 L228 218" stroke="${acc}" stroke-opacity=".8" stroke-width="2"/>
      <circle cx="238" cy="130" r="2.6" fill="${acc}" opacity=".8"/>
    </g>`,
  daggers: (a, acc) => `
    <g>
      <path d="M84 300 L120 220 L124 268 L100 320 Z" fill="#1e1a22" stroke="${acc}" stroke-opacity=".5" stroke-width="1.5"/>
      <path d="M252 300 L216 220 L212 268 L236 320 Z" fill="#1e1a22" stroke="${acc}" stroke-opacity=".5" stroke-width="1.5"/>
      <circle cx="140" cy="212" r="2" fill="${acc}" opacity=".7"/>
      <circle cx="196" cy="204" r="1.6" fill="${acc}" opacity=".55"/>
    </g>`,
  scythe: (a, acc) => `
    <g>
      <path d="M82 452 L232 96" stroke="#1b1620" stroke-width="8" stroke-linecap="round"/>
      <path d="M232 96 q-76 -10 -104 44 q58 -18 104 12 z" fill="#241a2a" stroke="${acc}" stroke-opacity=".6" stroke-width="1.6"/>
      <circle cx="232" cy="96" r="6" fill="${acc}" opacity=".7"/>
      <path d="M128 100 q14 22 6 40" stroke="${acc}" stroke-opacity=".3" fill="none" stroke-width="1.4"/>
    </g>`,
  orb: (a, acc) => `
    <g>
      <circle cx="238" cy="150" r="34" fill="none" stroke="${acc}" stroke-opacity=".45" stroke-width="1.6"/>
      <circle cx="238" cy="150" r="24" fill="${acc}" opacity=".22"/>
      <circle cx="238" cy="150" r="12" fill="${acc}" opacity=".8"/>
      <circle cx="238" cy="150" r="52" fill="none" stroke="${acc}" stroke-opacity=".2"/>
      <path d="M196 176 q-18 34 -12 62" fill="none" stroke="${acc}" stroke-opacity=".3" stroke-width="1.4"/>
      <g opacity=".75"><circle cx="268" cy="112" r="2.2" fill="${acc}"/><circle cx="206" cy="128" r="1.8" fill="${acc}"/></g>
    </g>`,
  fists: (a, acc) => `
    <g>
      <path d="M96 300 q-14 42 10 58 q22 14 40 -6" fill="none" stroke="#241c18" stroke-width="12" stroke-linecap="round"/>
      <path d="M224 300 q14 42 -10 58 q-22 14 -40 -6" fill="none" stroke="#241c18" stroke-width="12" stroke-linecap="round"/>
      <path d="M96 300 q-14 42 10 58" fill="none" stroke="${acc}" stroke-opacity=".5" stroke-width="2"/>
      <path d="M224 300 q14 42 -10 58" fill="none" stroke="${acc}" stroke-opacity=".5" stroke-width="2"/>
    </g>`,
  divine: (a, acc) => `
    <g>
      <path d="M240 118 L214 452" stroke="#2b2517" stroke-width="7" stroke-linecap="round"/>
      <path d="M240 118 L214 452" stroke="${acc}" stroke-opacity=".55" stroke-width="1.6"/>
      <g class="hs-halo">
        <circle cx="240" cy="86" r="30" fill="none" stroke="${acc}" stroke-opacity=".55" stroke-width="1.6"/>
        <circle cx="240" cy="86" r="44" fill="none" stroke="${acc}" stroke-opacity=".25"/>
        <circle cx="240" cy="86" r="17" fill="${acc}" opacity=".18"/>
      </g>
      <path d="M240 60 L240 112 M214 86 L266 86" stroke="${acc}" stroke-opacity=".8" stroke-width="2"/>
      <g class="wings" opacity=".5">
        <path d="M150 210 q-64 -22 -96 26 q46 -6 70 18 q18 -22 26 -44 z" fill="${acc}" opacity=".2"/>
        <path d="M170 214 q-54 -14 -80 24 q38 -4 58 16 z" fill="${acc}" opacity=".15"/>
      </g>
    </g>`,
};

function headgear(kind, acc, skin) {
  switch (kind) {
    case 'hood':
      return `<path d="M118 186 q-10 -62 24 -86 q26 -18 50 2 q26 22 12 84 q-16 14 -43 14 q-27 0 -43 -14 z"
          fill="#12101a" stroke="${acc}" stroke-opacity=".3"/>
        <path d="M126 176 q-4 -52 20 -70 M194 176 q4 -52 -20 -70" stroke="${acc}" stroke-opacity=".2" fill="none"/>
        <path d="M137 138 q23 -20 46 0 q-6 26 -23 28 q-17 -2 -23 -28 z" fill="#0a0810"/>
        <path d="M140 136 q20 -14 40 0" stroke="${acc}" stroke-opacity=".3" fill="none" stroke-width="1.4"/>
        <circle cx="152" cy="132" r="2.2" fill="${acc}"/><circle cx="168" cy="132" r="2.2" fill="${acc}"/>
        <path d="M160 152 q-6 8 0 12" stroke="${acc}" stroke-opacity=".25" fill="none"/>`;
    case 'helm':
      return `<path d="M126 132 q-2 -46 34 -54 q36 8 34 54 q-2 26 -14 32 l-40 0 q-12 -6 -14 -32 z" fill="#1b1a21" stroke="${acc}" stroke-opacity=".45" stroke-width="1.4"/>
        <path d="M132 128 l56 0 l0 8 l-56 0 z" fill="#06060a"/>
        <path d="M160 78 L160 92" stroke="${acc}" stroke-opacity=".6" stroke-width="2.4"/>
        <circle cx="150" cy="132" r="2.2" fill="${acc}"/><circle cx="170" cy="132" r="2.2" fill="${acc}"/>`;
    case 'skull':
      return `<path d="M128 130 q0 -50 32 -58 q32 8 32 58 q0 20 -8 28 l-48 0 q-8 -8 -8 -28 z" fill="#cfc9ae" opacity=".88"/>
        <ellipse cx="149" cy="126" rx="8" ry="9" fill="#0a0a0c"/><ellipse cx="171" cy="126" rx="8" ry="9" fill="#0a0a0c"/>
        <path d="M157 140 l6 0 l-3 8 z" fill="#0a0a0c"/>
        <path d="M148 158 l24 0 l0 8 l-24 0 z" fill="#8f8a70" opacity=".8"/>
        <circle cx="149" cy="126" r="2.4" fill="${acc}"/><circle cx="171" cy="126" r="2.4" fill="${acc}"/>`;
    case 'horns':
      return `<path d="M128 132 q-4 -44 32 -54 q36 10 32 54 q-4 28 -32 32 q-28 -4 -32 -32 z" fill="#171219" stroke="${acc}" stroke-opacity=".3"/>
        <path d="M128 96 q-26 -26 -20 -52 q22 10 32 40" fill="#221a1e" stroke="${acc}" stroke-opacity=".5" stroke-width="1.4"/>
        <path d="M192 96 q26 -26 20 -52 q-22 10 -32 40" fill="#221a1e" stroke="${acc}" stroke-opacity=".5" stroke-width="1.4"/>
        <circle cx="150" cy="128" r="3" fill="${acc}"/><circle cx="170" cy="128" r="3" fill="${acc}"/>`;
    case 'circlet':
      return `<ellipse cx="160" cy="118" rx="26" ry="28" fill="#0a0910"/>
        <ellipse cx="160" cy="118" rx="24" ry="26" fill="#0d0b12"/>
        <path d="M134 108 q26 -22 52 0" fill="none" stroke="${acc}" stroke-opacity=".85" stroke-width="2"/>
        <circle cx="160" cy="98" r="4" fill="${acc}"/>
        <circle cx="152" cy="120" r="2" fill="${acc}"/><circle cx="168" cy="120" r="2" fill="${acc}"/>`;
    case 'crown':
      return `<path d="M126 130 q-2 -46 34 -54 q36 8 34 54 q-4 26 -34 30 q-30 -4 -34 -30 z" fill="#0d0b11"/>
        <path d="M158 84 L160 64 L166 80 L176 62 L180 84" fill="none" stroke="${acc}" stroke-opacity=".9" stroke-width="2"/>
        <circle cx="160" cy="62" r="3" fill="${acc}"/>
        <circle cx="152" cy="126" r="2.4" fill="${acc}"/><circle cx="168" cy="126" r="2.4" fill="${acc}"/>`;
    default:
      return `<ellipse cx="160" cy="122" rx="24" ry="27" fill="#1a1410"/>
        <path d="M136 110 q24 -20 48 0" fill="none" stroke="${acc}" stroke-opacity=".4" stroke-width="1.6"/>
        <circle cx="152" cy="124" r="2" fill="${acc}"/><circle cx="168" cy="124" r="2" fill="${acc}"/>`;
  }
}

export function characterSVG(c) {
  const a = ART[c.id] || {};
  const acc = a.accent || c.color || '#d9b66f';
  const uid = `hs-${c.id}`;
  const robe = !!a.robe;
  return `<svg class="hs-figure${a.divine ? ' divine' : ''}" viewBox="0 0 320 480" role="img" aria-label="${c.name} concept art">
    <defs>
      <radialGradient id="${uid}-aura" cx="50%" cy="46%" r="50%">
        <stop offset="0%" stop-color="${acc}" stop-opacity=".16"/>
        <stop offset="48%" stop-color="${acc}" stop-opacity=".05"/>
        <stop offset="100%" stop-color="${acc}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${uid}-cloak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a2537"/><stop offset="46%" stop-color="#171422"/>
        <stop offset="100%" stop-color="#0a0911"/>
      </linearGradient>
      <linearGradient id="${uid}-metal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#4b4658"/><stop offset="38%" stop-color="#2b2736"/>
        <stop offset="72%" stop-color="#1a1723"/><stop offset="100%" stop-color="#100e17"/>
      </linearGradient>
      <linearGradient id="${uid}-cloth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${acc}" stop-opacity=".26"/>
        <stop offset="55%" stop-color="${acc}" stop-opacity=".07"/>
        <stop offset="100%" stop-color="${acc}" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <ellipse cx="160" cy="286" rx="118" ry="148" fill="url(#${uid}-aura)"/>
    <g class="hs-float">
      <ellipse cx="160" cy="455" rx="58" ry="8" fill="#000" opacity=".6"/>

      <path d="M132 176 q-46 92 -34 208 q-6 44 4 66 l48 0 l0 -44 l20 0 l0 44 l48 0 q10 -22 4 -66 q12 -116 -34 -208 z"
        fill="url(#${uid}-cloak)" stroke="${acc}" stroke-opacity=".16"/>
      <path d="M132 176 q-46 92 -34 208 q-6 44 4 66" fill="none" stroke="${acc}" stroke-opacity=".42" stroke-width="1.7"/>
      <path d="M188 176 q46 92 34 208 q6 44 -4 66" fill="none" stroke="${acc}" stroke-opacity=".24" stroke-width="1.4"/>
      <path d="M150 226 q-16 100 -8 196 M170 226 q16 100 8 196" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none"/>

      ${robe
        ? `<path d="M124 250 q-12 108 2 200 l68 0 q14 -92 2 -200 q-36 12 -72 0 z" fill="#141020"/>
           <path d="M140 258 q-6 96 0 186 M180 258 q6 96 0 186" stroke="${acc}" stroke-opacity=".24" stroke-width="1.3" fill="none"/>
           <path d="M126 372 q34 12 68 0" stroke="${acc}" stroke-opacity=".2" fill="none"/>
           <path d="M124 448 q36 10 72 0" stroke="${acc}" stroke-opacity=".3" stroke-width="1.6" fill="none"/>`
        : `<path d="M138 300 l-10 152 l24 0 l8 -152 z" fill="url(#${uid}-metal)" stroke="${acc}" stroke-opacity=".18"/>
           <path d="M182 300 l10 152 l-24 0 l-8 -152 z" fill="url(#${uid}-metal)" stroke="${acc}" stroke-opacity=".18"/>
           <path d="M132 402 l30 0 l0 10 l-32 0 z" fill="#0c0a13" stroke="${acc}" stroke-opacity=".22"/>
           <path d="M188 402 l-30 0 l0 10 l32 0 z" fill="#0c0a13" stroke="${acc}" stroke-opacity=".22"/>
           <path d="M146 316 l-2 76 M174 316 l2 76" stroke="${acc}" stroke-opacity=".16" stroke-width="1.2"/>
           <path d="M140 386 l22 0 l-2 22 l-22 0 z M180 386 l-22 0 l2 22 l22 0 z" fill="#1a1626" stroke="${acc}" stroke-opacity=".3"/>
           <path d="M136 258 q24 16 48 0 l6 46 q-30 14 -60 0 z" fill="#120f1b" stroke="${acc}" stroke-opacity=".22"/>
           <path d="M160 268 l0 38" stroke="${acc}" stroke-opacity=".3"/>`}

      <path d="M128 172 q32 -16 64 0 l12 96 q-44 16 -88 0 z" fill="url(#${uid}-metal)" stroke="${acc}" stroke-opacity=".3"/>
      <path d="M132 186 q28 14 56 0 l-4 44 q-24 12 -48 0 z" fill="url(#${uid}-cloth)"/>
      <path d="M160 196 l0 56" stroke="${acc}" stroke-opacity=".34" stroke-width="1.2"/>
      <path d="M136 210 q22 -8 44 0" stroke="${acc}" stroke-opacity=".26" fill="none"/>
      <circle cx="160" cy="214" r="5" fill="${acc}" opacity=".7"/>
      <circle cx="160" cy="214" r="10" fill="none" stroke="${acc}" stroke-opacity=".35"/>

      <path d="M130 184 q-26 2 -32 26 q-10 40 4 62 q6 10 16 4 q-12 -40 -4 -70 z" fill="#191522" stroke="${acc}" stroke-opacity=".18"/>
      <path d="M190 184 q26 2 32 26 q10 40 -4 62 q-6 10 -16 4 q12 -40 4 -70 z" fill="#191522" stroke="${acc}" stroke-opacity=".18"/>
      <ellipse cx="124" cy="190" rx="21" ry="13" transform="rotate(-16 124 190)" fill="url(#${uid}-metal)" stroke="${acc}" stroke-opacity=".38"/>
      <ellipse cx="196" cy="190" rx="21" ry="13" transform="rotate(16 196 190)" fill="url(#${uid}-metal)" stroke="${acc}" stroke-opacity=".38"/>
      <path d="M112 190 q12 -6 24 -2" stroke="${acc}" stroke-opacity=".45" fill="none" stroke-width="1.4"/>
      <path d="M208 190 q-12 -6 -24 -2" stroke="${acc}" stroke-opacity=".4" fill="none" stroke-width="1.4"/>

      <path d="M112 206 q-10 34 2 62 q4 10 12 6 l6 -20 q-8 -22 -6 -44 z" fill="#1c1826" stroke="${acc}" stroke-opacity=".16"/>
      <path d="M208 206 q10 34 -2 62 q-4 10 -12 6 l-6 -20 q8 -22 6 -44 z" fill="#1c1826" stroke="${acc}" stroke-opacity=".16"/>
      <path d="M120 268 q-4 16 6 24 q10 6 16 -2 l-4 -18 z" fill="#241f30" stroke="${acc}" stroke-opacity=".26"/>
      <path d="M200 268 q4 16 -6 24 q-10 6 -16 -2 l4 -18 z" fill="#241f30" stroke="${acc}" stroke-opacity=".26"/>

      <path d="M124 262 q36 16 72 0 l2 14 q-38 14 -76 0 z" fill="#0e0b14" stroke="${acc}" stroke-opacity=".26"/>
      <rect x="152" y="264" width="16" height="11" fill="${acc}" opacity=".5"/>

      <path d="M150 152 q10 -8 20 0" stroke="${acc}" stroke-opacity=".4" fill="none"/>
      <ellipse cx="160" cy="148" rx="23" ry="26" fill="#2b2233"/>
      <ellipse cx="160" cy="150" rx="20" ry="23" fill="#1d1724"/>
      <path d="M141 146 q19 14 38 0 q-3 18 -19 20 q-16 -2 -19 -20 z" fill="${acc}" opacity=".14"/>
      <path d="M143 132 q17 -8 34 0" stroke="${acc}" stroke-opacity=".22" fill="none"/>
      ${headgear(a.head, acc)}

      <g class="hs-glyphs" opacity=".85">
        <circle cx="78" cy="244" r="2.2" fill="${acc}"/><circle cx="248" cy="200" r="2.4" fill="${acc}"/>
        <circle cx="62" cy="326" r="1.7" fill="${acc}"/><circle cx="262" cy="298" r="1.9" fill="${acc}"/>
        <circle cx="100" cy="140" r="1.5" fill="${acc}"/><circle cx="224" cy="132" r="1.7" fill="${acc}"/>
        <circle cx="208" cy="352" r="1.6" fill="${acc}"/><circle cx="112" cy="368" r="1.4" fill="${acc}"/>
      </g>
      <path d="M200 264 q16 8 24 26" stroke="#1b1724" stroke-width="11" stroke-linecap="round" fill="none"/>
      <path d="M200 264 q16 8 24 26" stroke="${acc}" stroke-opacity=".2" stroke-width="1.4" fill="none"/>
      <rect x="220" y="288" width="20" height="15" rx="3" fill="url(#${uid}-metal)" stroke="${acc}" stroke-opacity=".45"/>
      ${WEAPONS[a.weapon] ? WEAPONS[a.weapon](a, acc) : ''}
      ${a.divine ? `<g class="hs-divine-rings" opacity=".6">
        <ellipse cx="160" cy="300" rx="106" ry="30" fill="none" stroke="${acc}" stroke-width="1.2"/>
        <ellipse cx="160" cy="318" rx="128" ry="38" fill="none" stroke="${acc}" stroke-width=".8" opacity=".6"/>
      </g>` : ''}
    </g>
  </svg>`;
}

export const BG_SVG = `<svg class="hs-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <radialGradient id="hs-sky" cx="62%" cy="24%" r="80%">
      <stop offset="0%" stop-color="#201636"/><stop offset="45%" stop-color="#120d21"/>
      <stop offset="100%" stop-color="#08070f"/>
    </radialGradient>
    <radialGradient id="hs-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#c9a5ff" stop-opacity=".55"/>
      <stop offset="42%" stop-color="#7b52c8" stop-opacity=".20"/>
      <stop offset="100%" stop-color="#7b52c8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hs-moon" cx="42%" cy="38%" r="62%">
      <stop offset="0%" stop-color="#efe3c6"/><stop offset="55%" stop-color="#cbae7a"/>
      <stop offset="100%" stop-color="#7a5a3c"/>
    </radialGradient>
    <linearGradient id="hs-far" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1a1430"/><stop offset="100%" stop-color="#0c0917"/>
    </linearGradient>
    <linearGradient id="hs-near" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0b0913"/><stop offset="100%" stop-color="#05040a"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#hs-sky)"/>
  <g class="hs-stars">
    ${Array.from({ length: 34 }, (_, i) => {
      const x = (i * 137) % 1580 + 10;
      const y = ((i * 79) % 430) + 20;
      const r = (i % 3) * 0.5 + 0.6;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#e8dcff" opacity="${0.15 + (i % 5) * 0.1}"/>`;
    }).join('')}
  </g>

  <g class="hs-far">
    <circle cx="470" cy="182" r="300" fill="url(#hs-glow)"/>
    <circle cx="470" cy="182" r="122" fill="url(#hs-moon)" opacity=".95"/>
    <circle cx="436" cy="166" r="118" fill="#0b0814" opacity=".95"/>
    <circle cx="470" cy="182" r="140" fill="none" stroke="#d9c090" stroke-opacity=".3"/>
    <circle cx="470" cy="182" r="178" fill="none" stroke="#a578f0" stroke-opacity=".14"/>
    <circle cx="470" cy="182" r="226" fill="none" stroke="#a578f0" stroke-opacity=".07"/>
  </g>

  <g class="hs-mid" opacity=".9">
    <path d="M0 660 L90 590 L150 630 L232 520 L300 610 L360 566 L430 650 L520 604 L600 668 L700 620 L790 676 L900 626 L990 680 L1080 630 L1180 684 L1280 640 L1380 690 L1500 644 L1600 696 L1600 900 L0 900 Z" fill="url(#hs-far)"/>
    <g fill="#100c1c" stroke="#c9a5ff" stroke-opacity=".22">
      <path d="M150 640 l0 -150 l18 -26 l18 26 l0 150 z"/><path d="M186 640 l0 -96 l14 -22 l14 22 l0 96 z"/>
      <path d="M212 640 l0 -186 l10 -20 l10 20 l0 186 z"/>
      <path d="M330 660 l0 -120 l16 -24 l16 24 l0 120 z"/><path d="M362 660 l0 -76 l12 -18 l12 18 l0 76 z"/>
      <path d="M1280 660 l0 -164 l20 -28 l20 28 l0 164 z"/><path d="M1320 660 l0 -108 l16 -22 l16 22 l0 108 z"/>
      <path d="M1352 660 l0 -70 l12 -18 l12 18 l0 70 z"/>
    </g>
    <g fill="#e8c98a">
      <rect x="169" y="556" width="4" height="7" opacity=".75"/><rect x="216" y="516" width="4" height="7" opacity=".6"/>
      <rect x="240" y="592" width="4" height="7" opacity=".45"/>
      <rect x="1298" y="542" width="4" height="7" opacity=".7"/><rect x="1340" y="586" width="4" height="7" opacity=".55"/>
      <rect x="1374" y="616" width="4" height="7" opacity=".4"/>
    </g>
    <g class="hs-islands">
      <g transform="translate(300,300)">
        <path d="M-70 0 q70 -34 140 0 q-18 46 -70 62 q-52 -16 -70 -62 z" fill="#141024" stroke="#a578f0" stroke-opacity=".18"/>
        <path d="M-20 60 q10 34 -6 58 M20 60 q-12 30 2 52" stroke="#a578f0" stroke-opacity=".16" fill="none"/>
        <path d="M-24 -22 l0 -52 l10 -14 l10 14 l0 52 z" fill="#0d0a16"/>
      </g>
      <g transform="translate(1330,262) scale(.86)">
        <path d="M-60 0 q60 -28 120 0 q-16 40 -60 54 q-44 -14 -60 -54 z" fill="#120e20" stroke="#a578f0" stroke-opacity=".16"/>
        <path d="M-10 54 q8 30 -4 52 M16 54 q-10 26 2 46" stroke="#a578f0" stroke-opacity=".14" fill="none"/>
      </g>
    </g>
  </g>

  <g class="hs-fog" opacity=".5">
    <ellipse cx="420" cy="770" rx="620" ry="90" fill="#5b3f86" opacity=".16"/>
    <ellipse cx="1180" cy="800" rx="540" ry="80" fill="#3f5f96" opacity=".12"/>
  </g>
  <g class="hs-near">
    <path d="M0 900 L0 760 q120 -46 240 -10 q120 36 220 150 z" fill="url(#hs-near)"/>
    <path d="M1600 900 L1600 742 q-140 -52 -270 6 q-120 54 -200 152 z" fill="url(#hs-near)"/>
    <g stroke="#a578f0" stroke-opacity=".16" fill="none">
      <path d="M40 900 q10 -120 70 -150 q60 30 70 150"/>
      <path d="M1470 900 q-10 -120 -70 -150 q-60 30 -70 150"/>
    </g>
    <g fill="#0a0811" stroke="#d9b66f" stroke-opacity=".14">
      <path d="M300 900 q30 -190 120 -190 q90 0 120 190 z"/>
      <path d="M1180 900 q30 -170 110 -170 q80 0 110 170 z"/>
    </g>
  </g>
</svg>`;

