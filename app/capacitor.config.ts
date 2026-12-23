import type { CapacitorConfig } from '@capacitor/cli'

const c: CapacitorConfig = {
  appId: 'dev.example.n5',
  appName: 'N5',
  webDir: 'dist',
  backgroundColor: '#17143a',
  plugins: {
    SystemBars: { insetsHandling: 'native' },
    SplashScreen: { launchAutoHide: false },
    LocalNotifications: { smallIcon: 'ic_stat_n5', iconColor: '#d8321c' },
  },
}
export default c
