# 🔥 IoT Sensor Kebakaran - Aplikasi Android

Aplikasi Android untuk monitoring IoT Sensor Kebakaran secara realtime menggunakan Ionic Framework + Angular.

## 📱 Fitur Utama

- **Dashboard Realtime** - Monitoring status kebakaran dengan polling otomatis setiap 5 detik
- **Indikator Visual** - Warna hijau (AMAN) dan merah (BAHAYA) yang jelas
- **Detail Sensor** - Tampilan suhu, lokasi, dan waktu terakhir update
- **Histori Kejadian** - Daftar log kejadian dengan infinite scroll
- **UI Modern** - Dark theme dengan animasi dan efek visual premium
- **Error Handling** - Tampilan offline dan retry button

## 🛠️ Teknologi

- **Ionic Framework 8** - UI Components
- **Angular 20** - Frontend Framework
- **Capacitor** - Native Runtime
- **RxJS** - Reactive Programming
- **TypeScript** - Type Safety

## 📁 Struktur Project

```
src/
├── app/
│   ├── interfaces/
│   │   └── sensor.interface.ts    # TypeScript interfaces
│   ├── services/
│   │   └── api.service.ts         # API HTTP service
│   ├── pages/
│   │   ├── dashboard/             # Dashboard page
│   │   ├── history/               # History page
│   │   └── about/                 # About page
│   ├── tabs/                      # Bottom navigation
│   ├── app.routes.ts              # Routing configuration
│   └── app.component.ts           # Root component
├── environments/
│   ├── environment.ts             # Development config
│   └── environment.prod.ts        # Production config
└── global.scss                    # Global styles
```

## ⚙️ Konfigurasi

### 1. Edit Environment (WAJIB)

Edit file `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  
  // Ganti dengan URL API Laravel Anda
  apiUrl: 'http://your-laravel-api.test/api',
  
  // Ganti dengan API Key Anda
  apiKey: 'your-api-key-here',
  
  pollingInterval: 5000,  // 5 detik
  
  appName: 'IoT Sensor Kebakaran',
  appVersion: '1.0.0',
  teamName: 'Nama Tim Anda'
};
```

### 2. API Endpoints yang Digunakan

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/health` | Health check |
| GET | `/api/sensor/latest` | Data sensor terbaru |
| GET | `/api/sensor/logs` | Histori kejadian |

### 3. Header Authentication

```
X-API-KEY: your-api-key
```

## 🚀 Menjalankan Aplikasi

### Development (Browser)

```bash
# Install dependencies
npm install

# Run development server
ionic serve

# atau
npm start
```

### Build untuk Android

```bash
# Build web app
ionic build

# Sync dengan Capacitor
npx cap sync android

# Open Android Studio
npx cap open android

# Build APK di Android Studio:
# Build > Build Bundle(s) / APK(s) > Build APK(s)
```

### Live Reload di Android (Development)

```bash
ionic cap run android --livereload --external
```

## 📦 Build APK Release

1. **Build Production**
   ```bash
   ionic build --prod
   npx cap sync android
   ```

2. **Open Android Studio**
   ```bash
   npx cap open android
   ```

3. **Generate Signed APK**
   - Build > Generate Signed Bundle / APK
   - Pilih APK
   - Create new keystore atau gunakan existing
   - Pilih release
   - Finish

## 🔌 API Response Format

### GET /api/sensor/latest
```json
{
  "id": 1,
  "status": "AMAN",
  "api": true,
  "suhu": 25.5,
  "lokasi": "Ruang Server",
  "waktu": "2024-01-26T10:00:00.000000Z",
  "created_at": "2024-01-26T10:00:00.000000Z"
}
```

### GET /api/sensor/logs
```json
{
  "data": [
    {
      "id": 1,
      "status": "AMAN",
      "api": true,
      "suhu": 25.5,
      "lokasi": "Ruang Server",
      "waktu": "2024-01-26T10:00:00.000000Z",
      "created_at": "2024-01-26T10:00:00.000000Z"
    }
  ],
  "current_page": 1,
  "last_page": 5,
  "per_page": 20,
  "total": 100
}
```

## 🎨 Screenshots

### Dashboard - Status AMAN
- Background hijau gradient
- Icon shield dengan checkmark
- Detail suhu dan lokasi

### Dashboard - Status BAHAYA
- Background merah gradient
- Icon warning dengan animasi pulse
- Notifikasi visual yang jelas

### History
- List kejadian dengan infinite scroll
- Badge status berwarna
- Timestamp relatif

## 🔧 Troubleshooting

### Error: Cannot connect to API
1. Pastikan URL API di environment.ts benar
2. Pastikan API Key valid
3. Untuk development, pastikan `cleartext: true` di capacitor.config.ts
4. Untuk Android, tambahkan network_security_config jika diperlukan

### Error: Build failed
```bash
# Bersihkan cache
npm cache clean --force

# Hapus node_modules dan install ulang
rm -rf node_modules
npm install
```

## 📝 License

MIT License - Tim IoT Kebakaran

## 👥 Tim Pengembang

- Tim IoT Kebakaran
- Dibuat dengan ❤️ menggunakan Ionic & Angular
