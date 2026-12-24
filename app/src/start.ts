// whether the first ten minutes are over. Kept apart from progress, and safe if storage is off
// Skip must not bounce back when storage can be read but not written
let now = false

export function started() {
  if (now) return true
  try {
    return localStorage.getItem('started') === '1'
  } catch {
    // no storage: asking again on every visit would be worse than not asking
    return true
  }
}

export function setStarted() {
  now = true
  try {
    localStorage.setItem('started', '1')
  } catch {
    /* nothing to do */
  }
}
