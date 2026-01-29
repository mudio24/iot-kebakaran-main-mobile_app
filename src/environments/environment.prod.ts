// Production environment configuration for IoT Kebakaran App

export const environment = {
  production: true,

  // API Configuration - GANTI DENGAN URL PRODUCTION
  apiUrl: 'https://iot-kebakaran-api-production.up.railway.app/api',
  apiKey: 'IoT-Kebakaran-Secret-Key-2026',

  // Polling Configuration
  pollingInterval: 5000,  // 5 seconds

  // App Info
  appName: 'IoT Sensor Kebakaran',
  appVersion: '1.0.0',
  teamName: 'Tim IoT Kebakaran'
};
