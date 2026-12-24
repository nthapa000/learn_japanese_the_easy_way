// whether the first ten minutes are over. Kept apart from progress, and safe if storage is off
export function started() {
  try {
    return localStorage.getItem('started') === '1'
  } catch {
    // no storage: asking again on every visit would be worse than not asking
    return true
  }
}

export function setStarted() {
  try {
    localStorage.setItem('started', '1')
  } catch {
    /* nothing to do */
  }
}
