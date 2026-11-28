
# 📦 Tugas-Akhir-IS — Sistem Manajemen Stok Barang

<div align="center">

### Project Akhir Semester — Integrasi Sistem

**Tema: STOCK BARANG**

Dosen Pengampu: **Agung Tri Utomo, S.Kom., M.Kom.**

<br/>

![Python](https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Git](https://img.shields.io/badge/Git-Version_Control-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github&logoColor=white)

</div>

---

## 📋 Daftar Isi

- [Deskripsi Project](#-deskripsi-project)
- [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [Fitur dan Implementasi](#-fitur-dan-implementasi)
- [Struktur Project](#-struktur-project)
- [Prasyarat](#️-prasyarat)
- [Instalasi dan Konfigurasi](#-instalasi-dan-konfigurasi)
- [Menjalankan Aplikasi](#-menjalankan-aplikasi)
- [Kredensial Login](#-kredensial-login)
- [Konfigurasi Penting](#-konfigurasi-penting)
- [Pembagian Tugas Kelompok](#-pembagian-tugas-kelompok)
- [Git Workflow](#-git-workflow)
- [Panduan Front-end](#-panduan-untuk-anggota-front-end)
- [Checklist Evaluasi](#-checklist-evaluasi)

---

## 📌 Deskripsi Project

**Tugas-Akhir-IS** merupakan project akhir semester mata kuliah **Integrasi Sistem** dengan tema **Sistem Manajemen Stok Barang (Stock Barang)**.

Project ini dikembangkan sebagai aplikasi fullstack yang mengintegrasikan layanan **Back-end menggunakan FastAPI** dengan **Front-end menggunakan Next.js**.

Sistem dirancang untuk mengelola data stok barang melalui operasi CRUD (*Create, Read, Update, Delete*) serta menerapkan mekanisme autentikasi menggunakan JWT (*JSON Web Token*).

Pengembangan project dilakukan secara berkelompok dengan pembagian tugas berdasarkan fitur dan tanggung jawab masing-masing anggota.

### Arsitektur Sistem

Aplikasi menggunakan arsitektur client-server dengan pembagian sebagai berikut:

| Komponen | Teknologi | Tanggung Jawab |
|---|---|---|
| Back-end | FastAPI + Python 3.13 | Menyediakan REST API, autentikasi JWT, dan pengelolaan data barang |
| Front-end | Next.js App Router | Menyediakan antarmuka pengguna dan mengintegrasikan API |
| Styling | Tailwind CSS | Mengatur tampilan dan responsivitas antarmuka |
| Bahasa Front-end | TypeScript | Menyediakan sistem tipe data pada aplikasi |
| Authentication | JWT | Mengelola autentikasi dan otorisasi pengguna |
| API Communication | HTTP / REST API | Menghubungkan front-end dengan back-end |

### Alur Komunikasi Sistem

```text
        USER
         |
         v
   NEXT.JS FRONT-END
   (localhost:3000)
         |
         | HTTP Request
         | JWT Authorization
         v
    FASTAPI BACK-END
    (localhost:8000)
         |
         v
    API ENDPOINTS
         |
         v
   STOCK MANAGEMENT
   GET / POST / PUT / DELETE
         |
         v
     JSON RESPONSE
         |
         v
   NEXT.JS FRONT-END
         |
         v
   HASIL DITAMPILKAN
      KE USER
```

---

## 🛠️ Teknologi yang Digunakan

Berikut teknologi dan library utama yang digunakan dalam pengembangan project.

### Back-end

| Teknologi | Versi | Keterangan |
|---|---|---|
| Python | 3.13.x | Bahasa pemrograman back-end |
| FastAPI | Sesuai requirements | Framework REST API |
| Uvicorn | Sesuai requirements | ASGI server untuk menjalankan FastAPI |
| JWT | Sesuai implementasi | Autentikasi berbasis token |
| Pydantic | Sesuai requirements | Validasi dan pengelolaan data |

### Front-end

| Teknologi | Versi | Keterangan |
|---|---|---|
| Next.js | Sesuai package.json | Framework React dengan App Router |
| React | 19.x | Library antarmuka pengguna |
| TypeScript | 5.8.x | Bahasa pemrograman front-end |
| Tailwind CSS | 4.x | Framework CSS |
| Node.js | 20 LTS / 22.x | Runtime JavaScript |
| npm | 10+ | Package manager |

### Development Tools

| Tools | Keterangan |
|---|---|
| Git | Version control |
| GitHub | Repository dan kolaborasi |
| VS Code | Code editor |
| Swagger UI | Dokumentasi dan pengujian REST API |

---

## ✨ Fitur dan Implementasi

Project ini dirancang untuk menyediakan beberapa fitur utama berikut.

### 1. Authentication

- Login menggunakan username dan password.
- Autentikasi menggunakan JWT.
- Penyimpanan dan pengelolaan token autentikasi melalui API client.
- Validasi autentikasi sebelum mengakses fitur dashboard.
- Redirect pengguna setelah berhasil login.

### 2. Dashboard

Dashboard digunakan sebagai halaman utama untuk mengelola data stok barang.

Informasi yang direncanakan ditampilkan:

- Total record barang.
- ID barang yang sedang dipilih.
- Status koneksi API.
- Daftar seluruh barang.
- Preview data dalam format JSON.

### 3. Stock Management (CRUD)

Sistem menyediakan empat operasi utama:

| Method | Operasi | Fungsi |
|---|---|---|
| GET | Read | Mengambil dan menampilkan data barang |
| POST | Create | Menambahkan data barang baru |
| PUT | Update | Memperbarui data barang |
| DELETE | Delete | Menghapus data barang |

### 4. API Integration

- Integrasi komunikasi antara Next.js dan FastAPI.
- Pengiriman request menggunakan HTTP.
- Pengelolaan respons API dalam format JSON.
- Penggunaan JWT pada request yang membutuhkan autentikasi.
- Konfigurasi CORS agar kedua aplikasi dapat saling berkomunikasi.

---

## 📁 Struktur Project

Berikut struktur direktori project yang digunakan:

```text
Tugas-Akhir-IS/
│
├── API - FAST-API/                  # Back-end
│   │
│   ├── main.py                      # Endpoint API, JWT, dan CORS
│   ├── requirements.txt             # Dependencies Python
│   └── venv/                        # Virtual environment (tidak di-commit)
│
├── frontend/                        # Front-end Next.js
│   │
│   ├── app/                         # Next.js App Router
│   │   │
│   │   ├── login/
│   │   │   └── page.tsx             # Halaman Login (Anggota A)
│   │   │
│   │   ├── dashboard/
│   │   │   └── page.tsx             # Dashboard CRUD (Anggota B)
│   │   │
│   │   ├── layout.tsx               # Root layout (selesai)
│   │   ├── globals.css              # Global CSS dan Tailwind (selesai)
│   │   └── page.tsx                 # Halaman utama / Redirect (selesai)
│   │
│   ├── lib/
│   │   └── api.ts                   # API Client dan JWT Helper (selesai)
│   │
│   ├── components/                  # Komponen UI (opsional)
│   │
│   ├── .env.local                   # Konfigurasi URL API
│   ├── tsconfig.json                # Konfigurasi TypeScript
│   └── package.json                # Dependencies front-end
│
├── .gitignore                       # Konfigurasi Git Ignore
└── README.md                        # Dokumentasi project
```

### Keterangan

| File / Direktori | Fungsi |
|---|---|
| `API - FAST-API/main.py` | Menangani endpoint API, autentikasi JWT, dan konfigurasi CORS |
| `API - FAST-API/requirements.txt` | Menyimpan dependencies Python |
| `API - FAST-API/venv/` | Menyimpan virtual environment back-end |
| `frontend/app/login/page.tsx` | Halaman autentikasi pengguna |
| `frontend/app/dashboard/page.tsx` | Halaman dashboard dan pengelolaan stok barang |
| `frontend/app/layout.tsx` | Root layout aplikasi Next.js |
| `frontend/app/globals.css` | Styling global dan konfigurasi Tailwind CSS |
| `frontend/app/page.tsx` | Halaman utama aplikasi |
| `frontend/lib/api.ts` | Menyediakan fungsi komunikasi API dan helper JWT |
| `frontend/components/` | Menyimpan komponen antarmuka yang dapat digunakan kembali |
| `frontend/.env.local` | Menyimpan konfigurasi URL API |
| `frontend/package.json` | Menyimpan dependencies dan script front-end |

---

## ⚙️ Prasyarat

Sebelum menjalankan project, pastikan perangkat sudah memiliki beberapa tools berikut.

| Tools | Versi | Keterangan |
|---|---|---|
| Python | **3.13.x** | Runtime back-end |
| Node.js | 20 LTS / 22.x | Runtime front-end |
| npm | 10+ | Package manager |
| Git | Versi terbaru | Version control |

> ⚠️ **Penting:** Gunakan Python 3.13.x sesuai konfigurasi project. Hindari menggunakan Python 3.14 karena kompatibilitas dependency, khususnya `pydantic-core`, perlu dipastikan terlebih dahulu.

### Catatan Khusus CachyOS / Arch Linux

Pada lingkungan CachyOS / Arch Linux yang menggunakan Python 3.13 dengan OpenSSL 3.3 lokal, mungkin diperlukan konfigurasi tambahan ketika menjalankan back-end.

Hal ini disebabkan oleh penggunaan library OpenSSL yang berbeda antara Python dan library sistem.

Jika muncul error:

```text
error while loading shared libraries: libssl.so.3
```

Jalankan perintah berikut pada terminal back-end:

```bash
export LD_LIBRARY_PATH="$HOME/.openssl-3.3/lib:$HOME/.openssl-3.3/lib64:$LD_LIBRARY_PATH"
```

Setelah itu, jalankan kembali server FastAPI.

> ⚠️ **Perhatian:** Perintah `export LD_LIBRARY_PATH` tersebut hanya digunakan pada terminal back-end jika memang diperlukan. Jangan menjalankannya pada terminal front-end karena dapat mengganggu proses pemuatan library aplikasi lain, termasuk Node.js.

---

## 🚀 Instalasi dan Konfigurasi

### 1. Clone Repository

Clone repository project menggunakan perintah:

```bash
git clone https://github.com/alfrzimhmd/Tugas-Akhir-IS.git
```

Masuk ke direktori project:

```bash
cd Tugas-Akhir-IS
```

### 2. Persiapan Back-end

Masuk ke direktori back-end:

```bash
cd "API - FAST-API"
```

Buat virtual environment menggunakan Python 3.13:

```bash
python3.13 -m venv venv
```

Aktifkan virtual environment.

**Linux/macOS:**

```bash
source venv/bin/activate
```

**Windows:**

```bash
venv\Scripts\activate
```

Install seluruh dependencies:

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

Setelah proses instalasi selesai, back-end siap dijalankan.

### 3. Persiapan Front-end

Buka terminal baru dan masuk ke direktori project utama:

```bash
cd Tugas-Akhir-IS/frontend
```

Install seluruh dependencies:

```bash
npm install
```

Setelah proses instalasi selesai, front-end siap dijalankan.

---

## ▶️ Menjalankan Aplikasi

Project ini membutuhkan dua terminal terpisah karena back-end dan front-end berjalan pada server yang berbeda.

### 1. Menjalankan Back-end (Terminal 1)

Masuk ke direktori back-end:

```bash
cd "Tugas-Akhir-IS/API - FAST-API"
```

Aktifkan virtual environment:

```bash
source venv/bin/activate
```

**Khusus CachyOS / Arch Linux**, jika mengalami error OpenSSL seperti yang dijelaskan sebelumnya, jalankan:

```bash
export LD_LIBRARY_PATH="$HOME/.openssl-3.3/lib:$HOME/.openssl-3.3/lib64:$LD_LIBRARY_PATH"
```

Jalankan server FastAPI:

```bash
uvicorn main:app --reload
```

Jika berhasil, back-end dapat diakses melalui alamat berikut:

| Layanan | URL |
|---|---|
| API Server | http://127.0.0.1:8000 |
| Swagger UI | http://127.0.0.1:8000/docs |
| ReDoc | http://127.0.0.1:8000/redoc |

### 2. Menjalankan Front-end (Terminal 2)

Buka terminal baru tanpa menghentikan server back-end.

Masuk ke direktori front-end:

```bash
cd "Tugas-Akhir-IS/frontend"
```

Jalankan aplikasi Next.js:

```bash
npm run dev
```

Jika berhasil, front-end dapat diakses melalui:

```text
http://localhost:3000
```

### 3. Alamat Aplikasi

Setelah kedua server berhasil dijalankan, aplikasi dapat diakses melalui alamat berikut:

| Komponen | Alamat |
|---|---|
| Front-end | http://localhost:3000 |
| Back-end API | http://127.0.0.1:8000 |
| API Documentation | http://127.0.0.1:8000/docs |

> **Catatan:** Pastikan back-end tetap berjalan selama front-end digunakan karena seluruh komunikasi data dilakukan melalui REST API FastAPI.

---

## 🔐 Kredensial Login

Berikut kredensial akun yang disediakan untuk pengujian aplikasi.

| Username | Password | Role |
|---|---|---|
| `admin` | `agung123` | admin |

> ⚠️ **Catatan:** Kredensial tersebut merupakan akun untuk kebutuhan demonstrasi dan pengujian project. Jangan menggunakan konfigurasi kredensial default seperti ini pada aplikasi produksi.

---

## 🧩 Konfigurasi Penting

### 1. Environment Variable (`.env.local`)

File `.env.local` digunakan untuk menentukan alamat API yang akan diakses oleh aplikasi Next.js.

Lokasi file:

```text
frontend/.env.local
```

Isi konfigurasi:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Variabel tersebut digunakan oleh API Client pada file:

```text
frontend/lib/api.ts
```

**Mengapa `.env.local` di-commit?**

Pada project ini, file `.env.local` sengaja dimasukkan ke repository karena hanya berisi alamat URL API lokal, bukan informasi rahasia seperti password atau JWT secret.

Dengan demikian, anggota kelompok tidak perlu mengatur URL API secara manual.

> ⚠️ Jangan menyimpan password, secret key, JWT signing key, atau informasi sensitif lainnya dalam variabel dengan prefix `NEXT_PUBLIC_`, karena nilainya dapat terekspos ke browser.

### 2. Konfigurasi CORS pada FastAPI

CORS (*Cross-Origin Resource Sharing*) digunakan agar aplikasi Next.js yang berjalan pada port `3000` dapat berkomunikasi dengan FastAPI pada port `8000`.

Konfigurasi berikut sudah disiapkan pada `main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Konfigurasi tersebut memungkinkan front-end melakukan request ke back-end dengan berbagai HTTP method, termasuk GET, POST, PUT, dan DELETE.

### 3. API Client (`lib/api.ts`)

File `frontend/lib/api.ts` merupakan pusat komunikasi antara front-end dan back-end.

File ini sudah disiapkan oleh Arsitek dan menyediakan fungsi-fungsi yang dapat digunakan oleh anggota kelompok.

Fungsi yang tersedia meliputi:

- `login` — melakukan autentikasi pengguna.
- `getItem` — mengambil data barang.
- `createItem` — menambahkan data barang.
- `updateItem` — memperbarui data barang.
- `deleteItem` — menghapus data barang.
- `getMe` — mengambil informasi pengguna yang sedang login.
- `clearToken` — menghapus token autentikasi.

Anggota front-end cukup melakukan import fungsi yang dibutuhkan tanpa perlu membuat ulang mekanisme komunikasi API.

Contoh:

```typescript
import {
    login,
    getItem,
    createItem,
    updateItem,
    deleteItem,
    getMe,
    clearToken
} from '@/lib/api';
```

---

## 👥 Pembagian Tugas Kelompok

Pengembangan project dilakukan secara kolaboratif menggunakan Git Branch agar setiap anggota dapat mengerjakan bagian masing-masing tanpa mengganggu pekerjaan anggota lainnya.

| Anggota | Branch Git | File / Tugas | Status |
|---|---|---|---|
| **Alfarizi** | `main` | Konfigurasi project, `.gitignore`, `.env.local`, `lib/api.ts`, `app/page.tsx`, dan `README.md` | ✅ Selesai |
| **Anggota B** | `feature/login` | `frontend/app/login/page.tsx` | ⬜ TODO |
| **Anggota C** | `feature/dashboard` | `frontend/app/dashboard/page.tsx` | ⬜ TODO |
| **Anggota D** | `feature/testing` | Pengujian seluruh skenario dan dokumentasi laporan bug | ⬜ TODO |

### Tanggung Jawab Masing-Masing Anggota

**Arsitek**

- Menyiapkan struktur project.
- Mengatur konfigurasi back-end dan front-end.
- Menyiapkan API Client dan JWT Helper.
- Mengatur konfigurasi Git dan repository.
- Mengintegrasikan hasil pekerjaan anggota kelompok.

**Anggota A — Login**

- Mengembangkan halaman login.
- Mengintegrasikan form login dengan API.
- Mengirim kredensial ke endpoint autentikasi.
- Mengelola respons JWT.
- Mengarahkan pengguna ke dashboard setelah berhasil login.

**Anggota B — Dashboard**

- Mengembangkan halaman dashboard.
- Menampilkan statistik jumlah data barang.
- Menampilkan tabel daftar barang.
- Mengimplementasikan fungsi GET, POST, PUT, dan DELETE.
- Membuat form input dan pengelolaan data barang.
- Menampilkan preview data dalam format JSON.

**Anggota C — Testing**

- Melakukan pengujian seluruh fitur aplikasi.
- Menguji proses login dan autentikasi JWT.
- Menguji operasi CRUD.
- Menguji komunikasi front-end dan back-end.
- Mencatat bug atau kesalahan yang ditemukan.
- Menyusun laporan hasil pengujian.

---

## 🌿 Git Workflow

Setiap anggota kelompok menggunakan branch masing-masing untuk mengembangkan fitur yang telah ditentukan.

### Alur Kerja Anggota

**1. Clone Repository**

Clone repository satu kali:

```bash
git clone <URL_REPO>
cd Tugas-Akhir-IS
```

**2. Install Dependencies Front-end (Jika Dibutuhkan)**

```bash
cd frontend
npm install
cd ..
```

**3. Buat Branch Sesuai Tugas**

Contoh untuk Anggota A:

```bash
git checkout -b feature/login
```

Untuk Anggota B:

```bash
git checkout -b feature/dashboard
```

Untuk Anggota C:

```bash
git checkout -b feature/testing
```

**4. Kerjakan Bagian Masing-Masing**

Edit file yang telah ditentukan sesuai pembagian tugas.

**5. Commit Perubahan**

Setelah pekerjaan selesai:

```bash
git add .
git commit -m "feat: implementasi halaman login dan integrasi JWT"
```

**6. Push Branch ke GitHub**

Contoh untuk Anggota A:

```bash
git push origin feature/login
```

**7. Buat Pull Request**

Buka repository di GitHub, kemudian buat Pull Request (PR) dari branch masing-masing menuju branch `main`.

Alur integrasi:

```text
feature/login
      |
      v
   Pull Request
      |
      v
     main
      ^
      |
   Pull Request
      |
feature/dashboard
```

Setelah Pull Request diperiksa dan disetujui, perubahan dapat digabungkan ke branch `main`.

> ⚠️ **Penting:** Hindari mengerjakan langsung pada branch `main` untuk tugas yang menjadi tanggung jawab anggota lain. Gunakan branch masing-masing agar proses kolaborasi lebih terstruktur.

---

## 📝 Panduan untuk Anggota Front-end

Khusus Anggota A dan Anggota B yang bertanggung jawab mengembangkan halaman front-end, terdapat beberapa hal yang perlu diperhatikan.

### 1. File yang Dikerjakan

Anggota A hanya perlu mengedit:

```text
frontend/app/login/page.tsx
```

Anggota B hanya perlu mengedit:

```text
frontend/app/dashboard/page.tsx
```

Kedua file tersebut sudah disiapkan sebagai placeholder dan memiliki komentar `TODO` sebagai petunjuk implementasi.

### 2. Gunakan API Client yang Sudah Disediakan

Seluruh fungsi komunikasi API sudah disiapkan oleh Arsitek pada:

```text
frontend/lib/api.ts
```

Anggota tidak perlu membuat ulang fungsi login, GET, POST, PUT, DELETE, maupun helper JWT.

Cukup import fungsi yang dibutuhkan.

Contoh:

```typescript
import {
    login,
    getItem,
    createItem,
    updateItem,
    deleteItem,
    getMe,
    clearToken
} from '@/lib/api';
```

### 3. Gunakan Tailwind CSS

Seluruh styling front-end menggunakan Tailwind CSS yang sudah dikonfigurasi dalam project.

Gunakan utility classes Tailwind untuk membuat tampilan yang responsif dan konsisten.

### 4. Referensi Desain UI

Untuk panduan tampilan antarmuka, gunakan referensi dari **halaman 10–13 pada PDF panduan dosen**.

Beberapa elemen yang perlu diperhatikan:

- Kartu statistik.
- Form input data barang.
- Tabel daftar barang.
- Tombol aksi CRUD.
- Preview data dalam format JSON.

> **Catatan:** Pastikan perubahan yang dilakukan tidak mengubah konfigurasi global, API Client, atau file milik anggota lain tanpa koordinasi terlebih dahulu.

---

## ✅ Checklist Evaluasi

Checklist berikut digunakan untuk memantau progres pengembangan project berdasarkan kebutuhan dan panduan dosen.

### Back-end dan Integrasi

- [x] Back-end FastAPI telah disiapkan.
- [x] Autentikasi JWT telah diimplementasikan.
- [x] CORS telah dikonfigurasi untuk komunikasi dengan port 3000.
- [x] Front-end Next.js telah dikonfigurasi untuk terhubung dengan API.
- [x] API Client (`lib/api.ts`) telah disiapkan.
- [ ] Seluruh endpoint API berhasil diuji.

### Front-end

- [x] Root layout Next.js telah disiapkan.
- [x] Global CSS dan Tailwind CSS telah dikonfigurasi.
- [x] Halaman utama dan redirect telah disiapkan.
- [ ] Halaman login berhasil mengirim kredensial dan memproses JWT.
- [ ] Login berhasil mengarahkan pengguna ke dashboard.
- [ ] Dashboard menampilkan total record barang.
- [ ] Dashboard menampilkan ID barang yang dipilih.
- [ ] Dashboard menampilkan status koneksi API.
- [ ] Tabel daftar barang berhasil ditampilkan.
- [ ] Preview JSON berhasil ditampilkan.
- [ ] Form input data barang berhasil dibuat.
- [ ] Operasi GET berhasil dijalankan.
- [ ] Operasi POST berhasil dijalankan.
- [ ] Operasi PUT berhasil dijalankan.
- [ ] Operasi DELETE berhasil dijalankan.

### Testing dan Integrasi Akhir

- [ ] Pengujian autentikasi JWT.
- [ ] Pengujian seluruh operasi CRUD.
- [ ] Pengujian komunikasi front-end dan back-end.
- [ ] Tidak terdapat error atau bug yang mengganggu penggunaan aplikasi.
- [ ] Seluruh fitur berhasil diintegrasikan.
- [ ] Aplikasi siap untuk demonstrasi dan presentasi.

---

<div align="center">

### 💻 Developed with ❤️

**Project Akhir Semester — Integrasi Sistem**

*Universitas Islam Negeri Salatiga*

<br/>

> "Tidak ada yang instan, semua butuh perjuangan."

**— Agung Tri Utomo**

</div>
