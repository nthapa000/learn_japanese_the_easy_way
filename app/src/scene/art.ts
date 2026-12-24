// the paper theatre, carried over from the prototype. Every string here is our own fixed drawing
export const BG = {
  office:
    '<rect width="800" height="430" fill="#9fd8ea"/><rect x="60" y="40" width="300" height="170" fill="#eaf9ff"/><path d="M60 210V150h50V100h46v40h40V80h50v70h44v-30h70v90z" fill="#6fb3cf"/><path d="M210 40v170M60 125h300" stroke="#fff" stroke-width="8"/><rect x="470" y="70" width="250" height="130" rx="8" fill="#fff"/><g fill="#ffcf2b"><rect x="490" y="90" width="44" height="38"/><rect x="620" y="138" width="44" height="38"/></g><g fill="#ff8a70"><rect x="556" y="90" width="44" height="38"/><rect x="490" y="138" width="44" height="38"/></g><rect y="330" width="800" height="100" fill="#4b7f9b"/>',
  call: '<rect width="800" height="430" fill="#312b7d"/><rect x="40" y="30" width="350" height="330" rx="18" fill="#7cc4dd"/><rect x="410" y="30" width="350" height="330" rx="18" fill="#ffb199"/><path d="M40 250h350v92a18 18 0 01-18 18H58a18 18 0 01-18-18z" fill="#4b8fae"/><path d="M410 250h350v92a18 18 0 01-18 18H428a18 18 0 01-18-18z" fill="#e07b62"/><g fill="#fff"><circle cx="350" cy="396" r="18"/><circle cx="400" cy="396" r="18"/></g><circle cx="450" cy="396" r="18" fill="#ff5a43"/>',
  shop: '<rect width="800" height="430" fill="#fff0b8"/><rect width="800" height="46" fill="#0f8f7a"/><path d="M0 46h800v14H0z" fill="#ff7a5f"/><g fill="#d9a441"><rect x="50" y="150" width="700" height="12"/><rect x="50" y="240" width="700" height="12"/></g><g fill="#2f56c6"><rect x="80" y="100" width="34" height="50"/><rect x="124" y="92" width="34" height="58"/><rect x="560" y="190" width="54" height="50"/></g><g fill="#d8321c"><rect x="350" y="96" width="46" height="54"/><rect x="100" y="186" width="60" height="54"/><rect x="640" y="92" width="38" height="58"/></g><g fill="#0f8f7a"><circle cx="440" cy="126" r="24"/><circle cx="360" cy="216" r="24"/><circle cx="416" cy="216" r="24"/></g><rect y="330" width="800" height="100" fill="#c27f3a"/>',
}

const SKIN = ['#f3c9a2', '#eab98c', '#a96a40']
const HAIR = [
  '<path d="M-46-8Q-52-62 0-64Q52-62 46-8Q36-34 8-36Q-24-34-34-20Z"/>',
  '<path d="M-52 26Q-62-66 0-66Q62-66 52 26Q44 30 38 22L40-14Q10-20-6-38Q-20-18-40-12L-38 22Q-46 30-52 26Z"/>',
  '<path d="M-54 62Q-64-66 0-68Q64-66 54 62Q42 66 38 54L40-12Q8-18 0-44Q-10-18-40-12L-38 54Q-42 66-54 62Z"/>',
]
// skin, hair and shirt of each person
const LOOK: Record<string, [number, number, string]> = {
  アミット: [2, 0, '#d8321c'],
  佐藤: [0, 1, '#2f56c6'],
  鈴木: [1, 0, '#6b3fa8'],
  店員: [0, 2, '#0f8f7a'],
  客: [2, 0, '#d8321c'],
}

export function puppet(who: string, x: number, talking: boolean, mood: 'good' | 'puzzled' | null) {
  const [s, hair, shirt] = LOOK[who] ?? [0, 0, '#5b4a9c']
  const mouth =
    mood === 'puzzled'
      ? '<path d="M-10 27q10-9 20 0" fill="none" stroke="#5a1f14" stroke-width="4" stroke-linecap="round"/>'
      : talking
        ? '<ellipse cy="24" rx="9" ry="8" fill="#7a2417"/>'
        : '<path d="M-12 20q12 12 24 0" fill="none" stroke="#5a1f14" stroke-width="4" stroke-linecap="round"/>'
  const sign =
    mood === 'puzzled'
      ? '<circle cx="58" cy="-66" r="24" fill="#fff"/><text x="58" y="-55" text-anchor="middle" font-size="32" font-weight="800" fill="#d8321c">?</text>'
      : mood === 'good'
        ? '<path d="M50-70l8 16 17 3-12 12 3 17-16-8-15 8 3-17-13-12 17-3z" fill="#ffcf2b" stroke="#1d1a4b" stroke-width="3"/>'
        : ''
  return `<g transform="translate(${x} 232)"><g class="${talking ? 'hop' : ''}"><rect x="-6" y="120" width="12" height="130" fill="#c98f4e"/><path d="M-78 196Q-80 76-30 62L30 62Q80 76 78 196Z" fill="${shirt}"/><path d="M30 62Q80 76 78 196L38 196Q46 110 30 62Z" fill="#0002"/><path d="M-18 60L0 88L18 60Z" fill="#fff"/><rect x="-15" y="34" width="30" height="34" rx="10" fill="${SKIN[s]}"/><ellipse rx="43" ry="47" fill="${SKIN[s]}"/><g fill="#241a33">${HAIR[hair]}<circle cx="-16" cy="2" r="4.5"/><circle cx="16" cy="2" r="4.5"/></g><path d="M-24-10h14M10-10h14" stroke="#241a33" stroke-width="3" stroke-linecap="round"/>${mouth}</g>${sign}</g>`
}

// the red curtains at the sides and along the top
export const CURTAIN =
  '<path d="M0 0h34q14 210-10 430H0zM800 0h-34q-14 210 10 430h24z" fill="#d8321c"/><path d="M0 0h800v22q-50 26-100 0t-100 0-100 0-100 0-100 0-100 0-100 0-100 0z" fill="#b32412"/>'
