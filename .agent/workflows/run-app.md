---
description: Cara menjalankan aplikasi IoT Kebakaran untuk development
---

# Development Workflow - IoT Sensor Kebakaran

## Prerequisites
- Node.js 18+ terinstall
- Android Studio terinstall (untuk build APK)
- Java JDK 17+ terinstall

## Steps

1. Pastikan berada di folder project
```bash
cd c:\laragon\www\iotkebakaran
```

2. Install dependencies (jika belum)
```bash
npm install
```

3. Edit konfigurasi API di `src/environments/environment.ts`
   - Ubah `` dengan URL API Laravel Anda
   - Ubah `apiKey` dengan API Key Anda

// turbo
4. Jalankan development server
```bash
ionic serve
```

5. Buka browser di http://localhost:8100

## Testing di Android Device

// turbo-all
1. Build aplikasi
```bash
ionic build
```

2. Sync dengan Capacitor
```bash
npx cap sync android
```

3. Jalankan di device dengan live reload
```bash
ionic cap run android --livereload --external
```

## Build APK Release

1. Build production
```bash
ionic build --prod
npx cap sync android
```

2. Buka Android Studio
```bash
npx cap open android
```

3. Di Android Studio:
   - Build > Generate Signed Bundle / APK
   - Pilih APK
   - Create keystore atau gunakan existing
   - Pilih release
   - Finish

APK akan tersedia di: `android/app/build/outputs/apk/release/`
