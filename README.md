# Jarvint - Builder Intelligence Platform

Jarvint adalah platform *Builder Intelligence* yang dirancang khusus untuk memahami identitas teknis Anda, membantu menemukan komunitas yang relevan, peluang karir (opportunities), dan proyek kolaboratif, serta menyediakan jalur pembelajaran yang cerdas.

Proyek ini merupakan bentuk *monolith* modern yang dibangun menggunakan **Next.js (App Router)**. Sebelumnya, proyek ini terpisah antara frontend (React/CRA) dan backend (Python/FastAPI). Saat ini, seluruh sistem berjalan secara terpadu (Full-stack) di dalam satu repositori Next.js.

## 🚀 Teknologi Utama

- **Framework**: [Next.js 16+](https://nextjs.org/) (App Router & API Routes)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Database**: MongoDB (via Node.js `mongodb` driver)
- **Bahasa**: TypeScript & JavaScript (Legacy React Components)
- **State Management & Data Fetching**: React Context (`AuthContext`, `LanguageContext`), Axios
- **I18n**: Dukungan dwibahasa (Bahasa Indonesia & English) bawaan.

## 📂 Struktur Direktori

```text
src/
├── app/                      # Next.js App Router (Halaman & API)
│   ├── api/                  # Backend API Routes (Serverless Functions)
│   │   ├── auth/             # Autentikasi & Onboarding
│   │   ├── communities/      # Diskusi dan komunitas
│   │   ├── feed/             # Postingan sosial
│   │   ├── intelligence/     # Analisis profil AI & rangkuman dashboard
│   │   ├── learn/            # Course, track pembelajaran, & leaderboard
│   │   ├── opportunities/    # Pekerjaan & generator lamaran kerja (AI)
│   │   ├── payments/         # Pembayaran (Stripe status, donasi)
│   │   ├── profile/          # Profil pengguna
│   │   └── projects/         # Manajemen proyek (Build Together)
│   ├── build-together/       # Halaman Proyek Kolaborasi
│   ├── communities/          # Halaman Komunitas
│   ├── dashboard/            # Halaman Utama Dashboard Builder
│   ├── discover/             # Pencarian / Eksplorasi
│   ├── feed/                 # Halaman Sosial (Postingan)
│   ├── learn/                # Modul Pembelajaran (Courses & Tracks)
│   ├── login/                # Halaman Autentikasi
│   ├── opportunities/        # Portal Lowongan Pekerjaan
│   ├── payment/              # Halaman Status Pembayaran
│   └── profile/              # Halaman Profil Pengguna
│
├── legacy/                   # Komponen bawaan dari versi React terdahulu
│   ├── components/           # UI Components (termasuk Shadcn UI base)
│   ├── context/              # React Contexts (AuthContext, LanguageContext)
│   ├── hooks/                # Custom React Hooks
│   └── i18n/                 # File Translasi (ID & EN)
│
└── lib/                      # Utilitas Umum
    ├── mongodb.ts            # Singleton koneksi ke database MongoDB
    └── utils.ts              # Fungsi utilitas seperti `cn()` (clsx/tailwind-merge)
```

## ⚙️ Cara Menjalankan (Development)

1. **Instalasi Dependensi**
   Pastikan Anda sudah menginstal Node.js versi terbaru.
   ```bash
   npm install
   # atau
   yarn install
   ```

2. **Konfigurasi Environment Variables**
   Buat file `.env.local` di root folder dan tambahkan URI MongoDB Anda:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/jarvint
   NEXT_PUBLIC_BACKEND_URL=
   ```
   *(Catatan: `NEXT_PUBLIC_BACKEND_URL` dikosongkan agar request API dari klien langsung mengarah ke domain `/api/...` bawaan Next.js).*

3. **Jalankan Development Server**
   ```bash
   npm run dev
   # atau
   yarn dev
   ```

4. Buka [http://localhost:3000](http://localhost:3000) di browser Anda untuk melihat aplikasi berjalan.

## 🏗 Fitur Inti (Features)

1. **Autentikasi & Onboarding**
   Manajemen sesi pengguna dan pengaturan profil awal untuk menentukan *target role* dan minat teknis.
2. **Dashboard Intelligence**
   Rangkuman metrik aktivitas Anda, keselarasan karir, dan rekomendasi AI (Artificial Intelligence) berdasarkan portofolio Anda.
3. **Build Together (Projects)**
   Berpartisipasi atau membuat proyek open-source, mencari anggota tim (builders), dan sistem *join request*.
4. **Learn (Tracks & Courses)**
   Jalur pembelajaran berbasis proyek yang berfokus pada teknologi terdepan (AI, Web3, Backend, dsb).
5. **Communities & Feed**
   Forum diskusi antar pengembang (builders) dan aliran postingan sosial untuk berbagi perkembangan terbaru.
6. **Opportunities (Jobs)**
   Lowongan pekerjaan yang disaring berdasarkan kesesuaian keahlian. Fitur AI akan membuat ringkasan lamaran kerja yang disesuaikan secara otomatis.

## 📝 Catatan Migrasi Monolith
- Semua *business logic* dari framework FastAPI (Python) lama telah diterjemahkan menjadi **Next.js API Route Handlers** (`src/app/api`).
- Format *Response* dibuat seidentik mungkin dengan sistem sebelumnya agar komponen React lama (`src/legacy`) dapat bekerja tanpa perombakan besar-besaran.
- Interaksi Database menggunakan Driver Node.js MongoDB (tanpa ORM) yang mengadopsi sintaks operasi MongoDB secara native, menggantikan Motor/PyMongo.
- Halaman UI menggunakan standard **Next.js App Router** (React Server & Client Components secara hibrida).

---

**Developed with ❤️ by Jarvint Team**
