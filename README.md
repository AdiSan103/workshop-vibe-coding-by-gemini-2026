# Karya Peserta

Website untuk mengumpulkan karya peserta workshop. Dibuat dengan Vite (vanilla JS) dan Firebase Firestore.

## Setup

1. Buat project di [Firebase Console](https://console.firebase.google.com) → tambah **Web app** → aktifkan **Firestore Database**.
2. Salin config web app ke file `.env` (lihat `.env.example`).
3. Firestore → tab **Rules** → tempel isi `firestore.rules` → **Publish**.
4. Jalankan:

```bash
npm install
npm run dev
```

Build untuk deploy (Vercel/Netlify): `npm run build` → output di `dist/`. Isi env yang sama di dashboard hosting.
