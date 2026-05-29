import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gamezone.encuesta',
  appName: 'GameZone',
  webDir: 'www',
  plugins: {
    Geolocation: {
      permissions: ['location']
    },
    SplashScreen: {
      launchShowDuration: 2000,
      showSpinner: false,
      backgroundColor: '#ffffff',
      androidScaleType: 'CENTER_CROP'
    }
  }
};

export default config;