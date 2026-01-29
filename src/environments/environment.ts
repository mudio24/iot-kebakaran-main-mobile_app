// Environment configuration for IoT Kebakaran App
// Replace with your actual API URL and API Key

export const environment = {
  production: false,

  // API Configuration
  apiUrl: 'https://iot-kebakaran-api-production.up.railway.app/api',  // Ganti dengan URL API Laravel Anda
  apiKey: 'IoT-Kebakaran-Secret-Key-2026',  // Ganti dengan API Key Anda

  // Polling Configuration
  pollingInterval: 5000,  // 5 seconds

  // App Info
  appName: 'IoT Sensor Kebakaran',
  appVersion: '1.0.0',
  teamName: 'Tim IoT Kebakaran'
};
