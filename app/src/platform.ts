import { browser, web } from '@n5/platform'

// the only door to sound and speech
export const P = web(browser())

// inside the Android app the sound ships with it, and pages are found by their file names only
export const inApp = () =>
  !!(globalThis as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
