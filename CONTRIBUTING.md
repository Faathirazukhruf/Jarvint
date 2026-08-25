# Panduan Kontribusi Jarvint (Contributing Guide)

Terima kasih atas ketertarikanmu untuk berkontribusi di Jarvint! Karena proyek ini berskala *Decoupled Monorepo*, mohon ikuti panduan setup lokal di bawah ini agar pengembangan berjalan lancar.

---

## 🛠️ Persyaratan (Prerequisites)
Sebelum mulai, pastikan kamu sudah menginstal:
1. **Node.js** (v18+) & **npm**
2. **Python** (v3.10+)
3. **MongoDB** (Jalankan secara lokal di `localhost:27017` atau gunakan MongoDB Atlas)
4. **Git**

---

## 🚀 Cara Menjalankan Secara Lokal

Kamu perlu menjalankan **dua terminal** secara bersamaan: satu untuk *Frontend*, satu untuk *Backend*.

### 0. Setup Environment Variables
Pertama, duplikasi file template environment:
```bash
cp .env.example .env.local
```
Lalu, isi variabel di dalam `.env.local` sesuai dengan kredensial milikmu.

### 1. Menjalankan Frontend (Next.js)
Buka terminal pertama di root folder proyek:
```bash
# Install dependencies
npm install

# Jalankan server
npm run dev
```
Aplikasi frontend akan berjalan di `http://localhost:3000`.

### 2. Menjalankan Backend (Python)
Buka terminal kedua dan masuk ke folder services:
```bash
cd services/backend

# Buat virtual environment (hanya pertama kali)
python -m venv venv

# Aktifkan virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Jalankan server API (misal dengan Uvicorn atau skrip server)
python server.py
```
Aplikasi backend biasanya berjalan di `http://localhost:8000` (atau sesuai konfigurasi `server.py`).

---

## 📜 Aturan Pembuatan Pull Request (PR)
1. **Branch Naming**: Gunakan standar penamaan seperti `feat/nama-fitur`, `fix/nama-bug`, atau `docs/nama-dokumen`.
2. **Conventional Commits**: Judul commit harus mengikuti standar, misalnya: `feat: add chat interface` atau `fix: resolve auth bug`.
3. **Pemisahan Logika**: Pastikan tidak ada *direct database query* di dalam kode Next.js (buat API route di Python jika butuh).
4. **Update Dokumentasi**: Jangan lupa update `ARCHITECTURE.md` atau `API_DOCS.md` jika kode kamu mengubah cara kerja sistem!
