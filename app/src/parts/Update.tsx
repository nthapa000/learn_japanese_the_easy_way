import { useEffect, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { inApp } from '../platform.ts'

// registered once. It tells whoever is listening that a new version waits
let ready = false
const listeners = new Set<() => void>()
// not in the Android app: it has the files already, and a saved copy would outlive an app update
const update = inApp()
  ? null
  : registerSW({
      onNeedRefresh() {
        ready = true
        for (const l of listeners) l()
      },
    })

// shown on the home screen only, so an update never cuts into a lesson
export function Update() {
  const [on, setOn] = useState(ready)
  useEffect(() => {
    const l = () => setOn(true)
    listeners.add(l)
    return () => void listeners.delete(l)
  }, [])
  if (!on) return null
  return (
    <div role="status" className="card flex flex-col gap-2 text-center">
      <p>A new version is ready.</p>
      <button type="button" className="btn" onClick={() => void update?.(true)}>
        Update now
      </button>
    </div>
  )
}
