// the paper theatre, carried over from the prototype. Every string here is our own fixed drawing
export const BG = {
  office:
    '<rect width="800" height="430" fill="#9fd8ea"/><rect x="60" y="40" width="300" height="170" fill="#eaf9ff"/><path d="M60 210V150h50V100h46v40h40V80h50v70h44v-30h70v90z" fill="#6fb3cf"/><path d="M210 40v170M60 125h300" stroke="#fff" stroke-width="8"/><rect x="470" y="70" width="250" height="130" rx="8" fill="#fff"/><g fill="#ffcf2b"><rect x="490" y="90" width="44" height="38"/><rect x="620" y="138" width="44" height="38"/></g><g fill="#ff8a70"><rect x="556" y="90" width="44" height="38"/><rect x="490" y="138" width="44" height="38"/></g><rect y="330" width="800" height="100" fill="#4b7f9b"/>',
  call: '<rect width="800" height="430" fill="#312b7d"/><rect x="40" y="30" width="350" height="330" rx="18" fill="#7cc4dd"/><rect x="410" y="30" width="350" height="330" rx="18" fill="#ffb199"/><path d="M40 250h350v92a18 18 0 01-18 18H58a18 18 0 01-18-18z" fill="#4b8fae"/><path d="M410 250h350v92a18 18 0 01-18 18H428a18 18 0 01-18-18z" fill="#e07b62"/><g fill="#fff"><circle cx="350" cy="396" r="18"/><circle cx="400" cy="396" r="18"/></g><circle cx="450" cy="396" r="18" fill="#ff5a43"/>',
  shop: '<rect width="800" height="430" fill="#fff0b8"/><rect width="800" height="46" fill="#0f8f7a"/><path d="M0 46h800v14H0z" fill="#ff7a5f"/><g fill="#d9a441"><rect x="50" y="150" width="700" height="12"/><rect x="50" y="240" width="700" height="12"/></g><g fill="#2f56c6"><rect x="80" y="100" width="34" height="50"/><rect x="124" y="92" width="34" height="58"/><rect x="560" y="190" width="54" height="50"/></g><g fill="#d8321c"><rect x="350" y="96" width="46" height="54"/><rect x="100" y="186" width="60" height="54"/><rect x="640" y="92" width="38" height="58"/></g><g fill="#0f8f7a"><circle cx="440" cy="126" r="24"/><circle cx="360" cy="216" r="24"/><circle cx="416" cy="216" r="24"/></g><rect y="330" width="800" height="100" fill="#c27f3a"/>',
  food: '<rect width="800" height="430" fill="#ffb84d"/><g fill="#d8321c"><path d="M70 0h130v96H70z"/><path d="M230 0h130v96H230z"/><path d="M440 0h130v96H440z"/><path d="M600 0h130v96H600z"/></g><g stroke="#8b1d10" stroke-width="3"><path d="M400 0v60"/></g><ellipse cx="400" cy="112" rx="42" ry="52" fill="#fff3d6"/><path d="M362 90h76M358 112h84M362 134h76" stroke="#e0a33a" stroke-width="4"/><rect y="336" width="800" height="94" fill="#8b4a1f"/><g><path d="M340 300h120q-8 44-60 44t-60-44z" fill="#fff"/><path d="M352 300q48-30 96 0z" fill="#ffcf2b"/></g>',
  station:
    '<rect width="800" height="430" fill="#bfe3ef"/><rect x="0" y="80" width="800" height="196" rx="24" fill="#f7fafc"/><rect y="200" width="800" height="26" fill="#0f8f7a"/><g fill="#345b8c"><rect x="40" y="110" width="110" height="76" rx="10"/><rect x="340" y="110" width="110" height="76" rx="10"/><rect x="640" y="110" width="110" height="76" rx="10"/></g><g fill="#c9d8e2" stroke="#8aa3b5" stroke-width="4"><path d="M190 98h110v178H190zM490 98h110v178H490z"/></g><rect x="280" y="12" width="240" height="54" rx="8" fill="#1d1a4b"/><text lang="ja" x="400" y="49" text-anchor="middle" font-size="28" font-weight="800" fill="#ffcf2b">3 番線</text><rect y="330" width="800" height="100" fill="#8d8a99"/><rect y="336" width="800" height="16" fill="#ffcf2b"/>',
  street:
    '<rect width="800" height="430" fill="#a9ddf0"/><path d="M0 330V150h120v-50h110v80h90V90h130v90h100v-60h120v40h130v170z" fill="#f0a27e"/><g fill="#fff2cf"><rect x="30" y="180" width="30" height="36"/><rect x="150" y="130" width="30" height="36"/><rect x="350" y="120" width="30" height="36"/><rect x="396" y="120" width="30" height="36"/><rect x="590" y="150" width="30" height="36"/><rect x="700" y="190" width="30" height="36"/></g><rect y="330" width="800" height="100" fill="#6d6a80"/><path d="M40 380h90M200 380h90M360 380h90M520 380h90M680 380h90" stroke="#fff" stroke-width="10"/><rect x="394" y="60" width="12" height="270" fill="#444"/><rect x="340" y="40" width="120" height="44" rx="20" fill="#2a2a3a"/><circle cx="364" cy="62" r="13" fill="#0fbf94"/><circle cx="400" cy="62" r="13" fill="#6b5a1f"/><circle cx="436" cy="62" r="13" fill="#6b2a22"/>',
  home: '<rect width="800" height="430" fill="#f7d9b0"/><rect x="250" y="40" width="300" height="290" fill="#b06a35"/><g fill="#fff7e4"><rect x="270" y="60" width="122" height="250"/><rect x="408" y="60" width="122" height="250"/></g><g stroke="#b06a35" stroke-width="5"><path d="M331 60v250M469 60v250M270 142h122M270 226h122M408 142h122M408 226h122"/></g><g fill="#0f8f7a"><ellipse cx="90" cy="250" rx="46" ry="70"/><ellipse cx="712" cy="250" rx="46" ry="70"/></g><rect x="64" y="300" width="52" height="40" fill="#d8321c"/><rect x="686" y="300" width="52" height="40" fill="#d8321c"/><rect y="336" width="800" height="94" fill="#c9995c"/>',
  clinic:
    '<rect width="800" height="430" fill="#d7f2ec"/><rect x="60" y="50" width="200" height="150" fill="#fff"/><path d="M160 80v90M115 125h90" stroke="#d8321c" stroke-width="26"/><rect x="520" y="60" width="210" height="120" fill="#fff"/><path d="M536 122h50l14-34 22 66 16-32h76" fill="none" stroke="#0f8f7a" stroke-width="7"/><rect y="330" width="800" height="100" fill="#7fc4b5"/>',
  site: '<rect width="800" height="430" fill="#ffd98a"/><path d="M80 330V70M80 90h420M500 90v60" stroke="#d8321c" stroke-width="14"/><path d="M484 150h32v26h-32z" fill="#444"/><g fill="#8fa7bd"><rect x="300" y="180" width="380" height="150"/></g><g fill="#5d7890"><rect x="300" y="222" width="380" height="8"/><rect x="300" y="272" width="380" height="8"/></g><rect y="330" width="800" height="100" fill="#b98247"/><path d="M0 330h800v18H0z" fill="#1d1a4b"/><path d="M20 330h40l-20 18H0zM120 330h40l-20 18h-40zM220 330h40l-20 18h-40zM320 330h40l-20 18h-40zM420 330h40l-20 18h-40zM520 330h40l-20 18h-40zM620 330h40l-20 18h-40zM720 330h40l-20 18h-40z" fill="#ffcf2b"/>',
  room: '<rect width="800" height="430" fill="#f5e6c0"/><rect x="150" y="40" width="500" height="180" rx="6" fill="#1f6b55"/><rect x="150" y="214" width="500" height="14" fill="#b5793f"/><text lang="ja" x="400" y="150" text-anchor="middle" font-size="60" font-weight="800" fill="#fff">日本語</text><rect y="330" width="800" height="100" fill="#c58a4b"/>',
  park: '<rect width="800" height="430" fill="#ffd9c2"/><circle cx="640" cy="90" r="50" fill="#ff7a5f"/><path d="M0 300Q180 170 380 270T800 240V430H0z" fill="#8ecf9c"/><rect x="386" y="150" width="26" height="190" fill="#8a5a3c"/><g fill="#ffb3c7"><circle cx="340" cy="130" r="56"/><circle cx="400" cy="90" r="64"/><circle cx="462" cy="130" r="56"/><circle cx="400" cy="150" r="50"/></g><rect y="336" width="800" height="94" fill="#5eae78"/>',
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
  プリヤ: [2, 2, '#0f8f7a'],
}
// everybody else is told apart by their place on the stage
const SHIRT = ['#0f8f7a', '#b0306f', '#5b4a9c']

export function puppet(
  { ja, f }: { ja: string; f: boolean },
  i: number,
  x: number,
  talking: boolean,
  mood: 'good' | 'puzzled' | null,
) {
  const [s, hair, shirt] = LOOK[ja] ?? [i % 2, f ? 2 : 0, SHIRT[i % 3]!]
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
