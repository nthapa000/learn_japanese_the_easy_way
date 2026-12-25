// puts the choices to work on the page and the voice, at once and at every start
import { P } from './platform.ts'
import { getPrefs, onPrefs } from './prefs.ts'

// the browser's own bar, the same colours as --sun and --bg
const BAR = { light: '#ffcf2b', dark: '#17143a' }

function apply() {
  const p = getPrefs()
  const root = document.documentElement
  if (p.theme === 'auto') delete root.dataset.theme
  else root.dataset.theme = p.theme
  root.toggleAttribute('data-calm', p.calm)
  for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    const own = m.media.includes('dark') ? 'dark' : 'light'
    m.content = BAR[p.theme === 'auto' ? own : p.theme]
  }
  // sounds and motion go off together, so calm mode quiets the effects too. Voices are the lesson
  P.audio.tune({ speed: p.speed, fx: p.fx && !p.calm })
}

apply()
onPrefs(apply)
