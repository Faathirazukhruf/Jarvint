# Jarvint Internal API Documentation

Dokumen ini berisi kontrak komunikasi (*API Contract*) antara **Next.js Frontend** dan **Python Backend**. Semua komunikasi harus menggunakan standar HTTP dan JSON.

*Catatan: Semua endpoint backend di bawah ini dijalankan di server Python (misal `http://localhost:8000`). Next.js dapat memanggilnya baik via `fetch` di Client Component maupun SSR.*

---

## 1. Authentication (`/api/auth`)

### A. Login
- **Endpoint**: `POST /auth/login`
- **Description**: Mengautentikasi *builder* dan mengembalikan akses token.
- **Payload (JSON)**:
  ```json
  {
    "email": "builder@jarvint.com",
    "password": "securepassword123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "token": "eyJhbG...",
    "user": {
      "id": "123",
      "name": "Faathir",
      "role": "AI Security Engineer"
    }
  }
  ```

---

## 2. Intelligence & AI (`/api/intelligence`)

### A. Chat with Jarvint
- **Endpoint**: `POST /intelligence/chat`
- **Description**: Mengirim pesan dari pengguna ke AI (LLM) Jarvint untuk mendapatkan *career/builder insights*.
- **Payload (JSON)**:
  ```json
  {
    "message": "Apa teknologi backend terbaik untuk scale aplikasi AI saat ini?",
    "session_id": "session-12345"
  }
  ```
- **Response (200 OK - Streaming / JSON)**:
  ```json
  {
    "reply": "Untuk skala besar, kamu bisa mempertimbangkan kombinasi Python (FastAPI) untuk pemrosesan AI dan...",
    "sources": ["architecture_docs"]
  }
  ```

---

## 3. Communities & Projects (`/api/projects`)

### A. Dapatkan Daftar Proyek
- **Endpoint**: `GET /projects`
- **Description**: Mengambil daftar proyek kolaboratif yang tersedia.
- **Parameters**: `?status=open&limit=10`
- **Response (200 OK)**:
  ```json
  {
    "projects": [
      {
        "id": "p-1",
        "title": "Open Source LLM Router",
        "author": "Faathir",
        "status": "open"
      }
    ]
  }
  ```

---
*Dokumentasi ini adalah template dasar. Pastikan untuk memperbarui dokumen ini setiap kali menambahkan Route baru di dalam `services/backend/routes/`.*
