import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.iotkebakaran.app',
  appName: 'IoT Sensor Kebakaran',
  webDir: 'www',

  // Android configurations
  android: {
    allowMixedContent: true, // Allow HTTP in development
    backgroundColor: '#1a1a2e',
  },

  // Server configuration for development
  server: {
    cleartext: true, // Allow HTTP connections
    androidScheme: 'https'
  },

  // Plugins configuration
  plugins: {
    StatusBar: {
      style: 'Dark',
      backgroundColor: '#1a1a2e'
    },
    Keyboard: {
      resize: 'body',
      resizeOnFullScreen: true
    }
  }
};

export default config;
