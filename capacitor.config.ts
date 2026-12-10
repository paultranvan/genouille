/// <reference types="@capacitor/local-notifications" />

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.paultranvan.genouille',
  appName: 'Genouille',
  // The web bundle ships inside the APK: no server, no remote updates.
  webDir: 'dist',
  android: {
    backgroundColor: '#f2f6ec',
  },
  plugins: {
    SystemBars: {
      // The page draws behind the system bars and pads itself with the
      // --safe-area-inset-* variables Capacitor injects (see index.css).
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_genouille',
      iconColor: '#1a7f45',
    },
  },
};

export default config;
