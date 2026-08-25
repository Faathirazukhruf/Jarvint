# Arsitektur & Keamanan Platform Jarvint

Dokumen ini menjelaskan rancangan arsitektur tingkat tinggi (high-level architecture) serta pendekatan keamanan yang diterapkan pada platform **Jarvint - Builder Intelligence**.

---

## 🏗️ 1. Tinjauan Arsitektur (High-Level Architecture)

Platform Jarvint menggunakan pola arsitektur **Frontend-Backend Separation** (Pemisahan Frontend & Backend) yang diletakkan dalam satu **Monorepo**.

Pendekatan ini memberikan keseimbangan terbaik antara kecepatan pengembangan (developer experience) dan skalabilitas produksi.

### Diagram Alur Sederhana:
```mermaid
graph LR
    Client[Browser / User] --> |HTTPS| Frontend[Next.js Frontend]
    Frontend --> |Internal API Call| Backend[Python Backend Service]
    Backend --> |Query| DB[(MongoDB)]
    Backend --> |Prompt / Logic| AI[AI Intelligence Engine]
```

---

## 🧩 2. Komponen Utama

### A. Frontend Layer (Next.js)
Berada di dalam direktori `src/app/`.
- **Framework**: Menggunakan Next.js (App Router) untuk performa rendering yang sangat cepat (SSR & React Server Components).
- **UI/UX**: Dibangun dengan Tailwind CSS dan komponen berbasis Shadcn UI agar estetika tetap premium dan interaktif.
- **Tanggung Jawab**: Menangani autentikasi sisi klien (melalui `AuthContext`), routing navigasi antar halaman, state management, dan menyajikan User Interface kepada pengguna akhir.

### B. Backend & Intelligence Layer (Python)
Berada di dalam direktori `services/backend/`.
- **Ekosistem**: Menggunakan Python yang merupakan standar industri untuk pemrosesan Artificial Intelligence (AI) dan Data Science.
- **Tanggung Jawab**: Memproses data secara asinkron, berkomunikasi dengan model LLM (Large Language Models) untuk *Builder Intelligence*, mengelola logika bisnis yang berat, dan berinteraksi langsung dengan database.

### C. Database Layer (MongoDB)
- **Tipe**: NoSQL Database (MongoDB).
- **Alasan**: Skema data yang fleksibel (JSON-like documents) sangat cocok untuk menyimpan profil pengguna, relasi antar *builder*, dan *history chat* AI yang dinamis dan bervariasi.

---

## 🚀 3. Skalabilitas & Deployment (Scalability)

Keuntungan utama dari pemisahan folder `src/` dan `services/` adalah kemampuan untuk melakukan **Scale Independen**:

1. **Frontend Deployment**: Next.js dapat di-*deploy* ke infrastruktur Edge Global (seperti Vercel atau AWS Amplify) yang akan mendistribusikan aset statis dan server-less API ke seluruh dunia, memberikan waktu muat (load time) yang instan.
2. **Backend Deployment**: Python service dapat di-*deploy* ke instance berbasis kontainer (seperti AWS ECS, Google Cloud Run, atau Railway) yang disetel khusus untuk tugas berat (compute-heavy) seperti pemrosesan AI.
3. **Pemisahan Traffic**: Lonjakan pengunjung (spike traffic) yang membebani Frontend tidak akan membuat layanan AI (Backend) mati, begitu pula sebaliknya.

---

## 🔒 4. Keamanan & Privasi (Security Model)

Sistem ini didesain agar aman dari berbagai kerentanan standar aplikasi web modern:

### A. Penyembunyian Logika Internal (API Proxying)
Karena menggunakan Next.js, aplikasi memiliki fitur server-side. Pengguna di browser **tidak pernah** menembak langsung ke Backend Python. 
Browser meminta data ke Next.js API Routes (Backend-for-Frontend), lalu server Next.js yang akan meneruskan *request* tersebut ke layanan Python internal secara tertutup. Ini menyembunyikan IP, port, dan skema backend asli dari publik.

### B. Pengamanan Variabel Sensitif (Environment Security)
- Semua API Key (seperti OpenAI key, MongoDB URI, Secret Keys) disimpan secara ketat di sisi server (dalam file `.env.local`).
- Browser/Client tidak akan pernah bisa membaca API Keys ini karena tidak diekspos (kecuali variabel yang memiliki prefix `NEXT_PUBLIC_`).

### C. Manajemen Sesi & Autentikasi (Auth)
- Autentikasi dikelola di sisi klien dan divalidasi silang oleh sisi server (melalui `AuthContext`). 
- Data sensitif pengguna (seperti kredensial login) tidak disimpan dalam *plain-text* dan akses diatur dengan mekanisme *token/cookie-based auth*.

### D. Keamanan Database
- Koneksi ke MongoDB harus menggunakan autentikasi URI yang terenkripsi (`mongodb+srv://`).
- Pengaturan whitelist IP (pada environment produksi) memastikan hanya server Backend Python dan server Next.js yang diizinkan untuk membaca dan menulis data ke database.

---
*Dokumen ini merupakan panduan *living document* yang akan terus diperbarui seiring berkembangnya platform Jarvint.*
