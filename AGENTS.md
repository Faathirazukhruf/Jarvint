<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Aturan Main Kolaborasi (AI & Human)

Dokumen ini adalah aturan mutlak bagi setiap pengembang (Manusia) dan AI Agent (seperti Antigravity/Jarvint Copilot) yang bekerja di repositori ini. 

Setiap kali melakukan tugas, aturan-aturan ini harus dipatuhi:

## 1. Sinkronisasi Dokumentasi (Documentation Driven Development)
Ini adalah aturan paling kritis: **Jika terjadi perubahan pada Arsitektur, Alur Data, atau Keamanan Sistem, maka file `ARCHITECTURE.md` (beserta dokumentasi lain seperti `README.md`) HARUS langsung diperbarui di PR/Commit yang sama.**
Jangan biarkan kode berjalan mendahului dokumentasinya. Dokumentasi harus selalu merepresentasikan keadaan *codebase* saat ini secara akurat.

## 2. Menjaga Batas Struktur Monorepo (Decoupled Architecture)
- **Frontend (`src/app`)**: Hanya boleh berisi logika tampilan (Next.js, Tailwind, React). Dilarang menyisipkan *direct database call* jika logika tersebut seharusnya ditangani Backend.
- **Backend (`services/`)**: Area eksklusif untuk layanan berbasis Python, integrasi AI, dan pemrosesan basis data.
Jangan mencampur file atau *dependency* dari kedua environment ini untuk menghindari *conflict* pada saat deployment.

## 3. Persetujuan pada Perubahan Masif
Jika AI (atau Developer) hendak melakukan perombakan arsitektur besar-besaran atau mengubah teknologi utama, wajib melakukan *Planning Mode* terlebih dahulu dan menyepakati desain sebelum mengeksekusi kode.
