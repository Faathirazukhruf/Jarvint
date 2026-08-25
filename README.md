# Jarvint - Builder Intelligence Platform

Jarvint adalah platform *Builder Intelligence* yang dirancang khusus untuk memahami identitas teknis Anda, membantu menemukan komunitas yang relevan, peluang karir (opportunities), dan proyek kolaboratif, serta menyediakan jalur pembelajaran yang cerdas.

Proyek ini dibangun menggunakan arsitektur **Decoupled Monorepo** yang memisahkan antara **Frontend (Next.js App Router)** di `src/app/` dan **Backend Services (Python AI & Services)** di `services/backend/`.

---

## 📚 Dokumentasi Proyek

Untuk memahami sistem Jarvint secara lebih dalam, silakan baca dokumentasi berikut:

- 🏗️ **[Arsitektur & Keamanan (`ARCHITECTURE.md`)](ARCHITECTURE.md)**: Penjelasan arsitektur *high-level*, alur data, dan *security model*.
- 🛠️ **[Panduan Kontribusi (`CONTRIBUTING.md`)](CONTRIBUTING.md)**: Langkah-langkah setup lingkungan *development* lokal (Frontend & Backend).
- 📜 **[Dokumentasi API (`API_DOCS.md`)](API_DOCS.md)**: Kontrak API antara Next.js Frontend dan Python Backend.
- 🤖 **[Aturan AI & Manusia (`AGENTS.md`)](AGENTS.md)**: Panduan & aturan main kolaborasi AI Copilot dan Developer.

---

## 🚀 Teknologi Utama

- **Frontend**: [Next.js 16+](https://nextjs.org/) (App Router & React Server Components)
- **Backend Services**: Python (AI Engine & Microservices di `services/backend`)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Database**: MongoDB
- **Bahasa**: TypeScript, JavaScript, Python
- **State & i18n**: React Context (`AuthContext`, `LanguageContext`), Dukungan ID & EN bawaan.

---

## 📂 Struktur Direktori

```text
jarvint/
├── src/                          # Frontend Application (Next.js)
│   ├── app/                      # Next.js App Router (Halaman & Client APIs)
│   ├── legacy/                   # Komponen bawaan / UI Components & Contexts
│   └── lib/                      # Utilitas & Koneksi MongoDB
│
├── services/                     # Backend & Microservices
│   ├── backend/                  # Python Service (AI Engine, Server, Routes)
│   └── frontend/                 # Legacy Frontend Assets / Services
│
├── ARCHITECTURE.md               # Dokumentasi Arsitektur & Keamanan
├── CONTRIBUTING.md               # Panduan Setup Development Lokal
├── API_DOCS.md                   # Kontrak API Internal
├── AGENTS.md                     # Aturan Main Kolaborasi AI & Developer
└── .env.example                  # Template Environment Variables
```

---

## ⚙️ Cara Menjalankan (Quick Start)

1. **Salin Environment Template**:
   ```bash
   cp .env.example .env.local
   ```
2. **Jalankan Frontend (Next.js)**:
   ```bash
   npm install
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

3. **Jalankan Backend (Python)** (opsional/jika memproses AI):
   Petunjuk lengkap jalankan backend Python dapat dilihat di **[CONTRIBUTING.md](CONTRIBUTING.md)**.

---

## 🏗 Fitur Inti (Features)

1. **Autentikasi & Onboarding**: Manajemen sesi pengguna dan pengaturan profil awal untuk menentukan *target role* dan minat teknis.
2. **Dashboard Intelligence**: Rangkuman metrik aktivitas Anda, keselarasan karir, dan rekomendasi AI berdasarkan portofolio Anda.
3. **Build Together (Projects)**: Berpartisipasi atau membuat proyek open-source, mencari anggota tim (*builders*), dan sistem *join request*.
4. **Learn (Tracks & Courses)**: Jalur pembelajaran berbasis proyek yang berfokus pada teknologi terdepan (AI, Web3, Backend, dsb).
5. **Communities & Feed**: Forum diskusi antar pengembang (*builders*) dan aliran postingan sosial untuk berbagi perkembangan terbaru.
6. **Opportunities (Jobs)**: Lowongan pekerjaan yang disaring berdasarkan kesesuaian keahlian, dilengkapi AI generator lamaran kerja.

---

**Developed with ❤️ by Jarvint Team**
