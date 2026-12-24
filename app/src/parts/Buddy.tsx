// the question's heading with Chochi beside it. The row is always there, so the heading keeps the keyboard
import { useEffect, type ReactNode } from 'react'
import { say } from '../lesson/Hear.tsx'
import { Chochi, type Pose } from './Chochi.tsx'

export function Buddy({ pose, children }: { pose: Pose | null; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{children}</div>
      {pose && <Chochi key={pose} pose={pose} size={56} />}
    </div>
  )
}

// said and sounded once, when today's work makes the streak longer
export function Lit({ days }: { days: number }) {
  useEffect(() => say('fx/streak'), [])
  return <p className="font-head text-xl font-bold">{days} days in a row</p>
}
