export type Pose =
  'hello' | 'happy' | 'cheer' | 'think' | 'listen' | 'speak' | 'oops' | 'sleep' | 'read' | 'write' | 'point' | 'streak'

// the lantern is company, not information, so screen readers skip it
export function Chochi({ pose, size = 120, sway = false }: { pose: Pose; size?: number; sway?: boolean }) {
  return (
    <img
      src={`/mascot/${pose}.svg`}
      alt=""
      width={size}
      height={size}
      className={`chochi ${sway ? 'sway' : pose === 'oops' ? 'shake' : ''}`}
      draggable={false}
    />
  )
}
