# Panduan Development Lokal EduTools Pro

## Persyaratan Sistem

1. **Node.js** (versi 18 atau lebih baru)
2. **NPM** atau **Yarn**
3. **Git**

## Setup Awal

### 1. Clone Repository
```bash
git clone <repository-url>
cd edutools-pro
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Buat file `.env` di root folder dan isi dengan:
```
MOCHA_USERS_SERVICE_API_URL=https://users-service.getmocha.com
MOCHA_USERS_SERVICE_API_KEY=your_api_key
MIDTRANS_CLIENT_KEY=your_midtrans_client_key
MIDTRANS_SERVER_KEY=your_midtrans_server_key
```

### 4. Setup Database Lokal
Wrangler akan otomatis membuat database D1 lokal:
```bash
npx wrangler d1 create edutools-local-db
```

### 5. Database Migration
Jalankan migration untuk setup tabel database:
```bash
npx wrangler d1 migrations apply edutools-local-db --local
```

## Menjalankan Development Server

### Opsi 1: Development dengan Wrangler (Recommended)
```bash
npm run dev
```
Ini akan menjalankan:
- Frontend React di `http://localhost:5173`
- Backend Cloudflare Worker di `http://localhost:8787`
- Database D1 lokal

### Opsi 2: Frontend Only
Jika hanya ingin mengembangkan frontend:
```bash
npx vite dev
```

## Struktur Development

```
edutools-pro/
├── src/
│   ├── react-app/          # Frontend React
│   │   ├── components/     # Komponen UI
│   │   ├── pages/          # Halaman aplikasi
│   │   ├── hooks/          # React hooks
│   │   └── contexts/       # Context providers
│   └── worker/             # Backend Cloudflare Worker
├── public/                 # Asset statis
├── package.json           # Dependencies
└── wrangler.json          # Konfigurasi Cloudflare
```

## URL Development

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8787/api
- **Database Console**: Gunakan `npx wrangler d1 execute`

## Commands Berguna

### Database
```bash
# Lihat schema database
npx wrangler d1 execute edutools-local-db --local --command="SELECT sql FROM sqlite_master WHERE type='table';"

# Execute SQL query
npx wrangler d1 execute edutools-local-db --local --command="SELECT * FROM user_profiles LIMIT 5;"

# Reset database
npx wrangler d1 migrations apply edutools-local-db --local --force
```

### Development
```bash
# Build production
npm run build

# Type checking
npx tsc --noEmit

# Linting
npm run lint
```

## Fitur yang Tersedia Lokal

✅ **Tersedia**:
- Semua fitur UI frontend
- CRUD operasi quiz, assessment, randomizer
- Database D1 lokal
- API endpoints
- Authentication (dengan setup yang tepat)
- File upload (terbatas)

❌ **Terbatas**:
- Payment gateway (perlu konfigurasi Midtrans sandbox)
- Email notifications
- Production authentication
- Cloud file storage

## Tips Development

1. **Hot Reload**: Perubahan di frontend akan auto-reload
2. **API Testing**: Gunakan browser dev tools atau Postman untuk test API
3. **Database Debugging**: Gunakan command wrangler untuk inspect database
4. **Error Debugging**: Check browser console dan terminal output

## Troubleshooting

### Port Sudah Digunakan
```bash
# Kill process yang menggunakan port 5173
npx kill-port 5173

# Atau gunakan port lain
npx vite dev --port 3000
```

### Database Error
```bash
# Reset database migration
npx wrangler d1 migrations apply edutools-local-db --local --force
```

### Authentication Error
Pastikan `.env` file berisi API key yang valid atau gunakan mode development tanpa auth.

## Production Deployment

Setelah development selesai, deploy ke Cloudflare:
```bash
npm run build
npx wrangler publish
```

## Support

Jika mengalami masalah, check:
1. Node.js version compatibility
2. Environment variables
3. Database migration status
4. Network connectivity untuk external APIs

---

**Happy Coding! 🚀**

Aplikasi siap untuk development lokal dengan fitur lengkap dan performance yang optimal.
