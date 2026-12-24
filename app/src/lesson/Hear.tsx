import { Icon } from '../parts/Icon.tsx'
import { spoken } from '../meaning.ts'
import { P } from '../platform.ts'

// text is read by the device voice when there is no clip
export const say = (id: string, text?: string, slow?: boolean) => {
  // calm mode switches the little effects off with the movement. Voices are the lesson, so they stay
  if (id.startsWith('fx/') && document.documentElement.hasAttribute('data-calm')) return
  void P.audio.play(id, { ...(slow && { slow }), ...(text && { text: spoken(id, text) }) }).catch(() => {})
}

export function Hear({ id, text }: { id: string; text?: string }) {
  return (
    <span className="flex flex-wrap justify-center gap-3">
      <button type="button" className="btn btn-sun" onClick={() => say(id, text)}>
        <Icon n="play" fill /> Play
      </button>
      <button type="button" className="btn" onClick={() => say(id, text, true)}>
        <Icon n="slow" /> Slow
      </button>
    </span>
  )
}
