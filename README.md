# LifeOS - Kişisel Yaşam Takip Uygulaması

Next.js 15, TypeScript, Tailwind CSS ve PostgreSQL ile geliştirilmiş kişisel yaşam takip uygulaması.

## Özellikler

### Auth Sistemi
- Email/Password ile kayıt ve giriş
- JWT token tabanlı authentication
- Güvenli password hashing (bcrypt)
- Protected routes (middleware)

### Tracker'lar
- **Uyku & Rejenerasyon**: Uyku evreleri, kalp atışı, solunum takibi
- **Derin Okuma & Flow**: Okuma süreleri, kesintiler, flow state
- **PPL Antrenman**: Push/Pull/Legs antrenman takibi
- **Yüzme**: Katılım ve süre takibi
- **Vitaminler**: Supplement takibi
- **Beslenme & Kilo**: Kilo, öğünler, kalori takibi

### Veri Yönetimi
- PostgreSQL veritabanında güvenli saklama
- LocalStorage fallback
- CSV export özelliği
- Tarih bazlı filtreleme

## Kurulum

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. PostgreSQL Veritabanı Oluşturun

PostgreSQL'de `lifeos` adında bir veritabanı oluşturun:

```sql
CREATE DATABASE lifeos;
```

### 3. Veritabanı Şemasını Oluşturun

```bash
psql -U your_username -d lifeos -f database/schema.sql
```

Veya PostgreSQL client'ınızdan `database/schema.sql` dosyasını çalıştırın.

### 4. Environment Variables

`.env.local` dosyasını düzenleyin ve PostgreSQL bağlantı bilgilerinizi girin:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/lifeos
JWT_SECRET=your-super-secret-jwt-key-change-this
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Önemli**: Production'da mutlaka güçlü bir JWT_SECRET kullanın!

### 5. Development Server'ı Başlatın

```bash
npm run dev
```

Uygulama `http://localhost:3000` adresinde çalışacaktır.

## Teknolojiler

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **Auth**: Custom JWT implementation
- **UI Components**: Custom components + shadcn/ui + Radix UI

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Yeni kullanıcı kaydı
- `POST /api/auth/login` - Kullanıcı girişi
- `POST /api/auth/logout` - Çıkış
- `GET /api/auth/me` - Mevcut kullanıcı bilgisi

### Entries
- `GET /api/entries?date=YYYY-MM-DD` - Belirli bir tarihin verisini getir
- `POST /api/entries` - Veri kaydet/güncelle
- `PUT /api/entries` - Kullanıcının tüm tarihlerini listele

## Deployment

### Vercel'e Deploy

1. Vercel'e GitHub repo'nuzu bağlayın
2. Environment variables'ı Vercel dashboard'dan ekleyin
3. PostgreSQL veritabanınızı bağlayın (Vercel Postgres veya harici)
4. Deploy edin

### Önerilen PostgreSQL Sağlayıcıları

- **Vercel Postgres** (Vercel ile entegre)
- **Neon** (Serverless PostgreSQL, ücretsiz tier)
- **Railway** (Kolay setup)
- **Render** (Ücretsiz tier)

### Environment Variables (Production)

Vercel'de şu environment variables'ları ekleyin:

```
DATABASE_URL=your_production_database_url
JWT_SECRET=your_strong_production_secret
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

## Project Structure

```
PlanApp/
├── app/                      # Next.js app directory
│   ├── api/                 # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   └── entries/        # Daily entries endpoints
│   ├── auth/               # Auth page
│   ├── history/            # History page
│   ├── sleep/              # Sleep tracker detail page
│   ├── book/               # Book tracker detail page
│   ├── sport/              # Sport tracker detail page
│   ├── swimming/           # Swimming tracker detail page
│   ├── vitamin/            # Vitamin tracker detail page
│   ├── diet/               # Diet tracker detail page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page (dashboard)
├── components/              # React components
│   ├── layout/             # Layout components
│   ├── trackers/           # Tracker card components
│   └── ui/                 # UI primitives
├── database/               # Database schemas
│   └── schema.sql         # PostgreSQL schema
├── lib/                    # Utilities
│   ├── hooks/             # Custom React hooks
│   ├── auth.ts            # Auth utilities
│   ├── csv-export.ts      # CSV export functions
│   ├── db.ts              # Database connection
│   └── formatters.ts      # Data formatters
├── types/                  # TypeScript types
├── middleware.ts           # Next.js middleware (auth)
└── .env.local             # Environment variables
```

## CSV Export

Her tarih için verilerinizi CSV formatında indirebilirsiniz:

1. History sayfasına gidin (`/history`)
2. İndirmek istediğiniz tarihin yanındaki Download ikonuna tıklayın
3. CSV dosyası otomatik olarak indirilir

CSV dosyalarını Excel veya Google Sheets'te açıp analiz edebilirsiniz.

## Geliştirme Notları

### Auth Sistemi
- JWT tokenlar 7 gün geçerli
- HttpOnly cookie kullanılıyor (XSS koruması)
- Middleware ile protected routes
- Password minimum 6 karakter

### Veritabanı
- User başına ayrı veriler (Row Level Security)
- JSONB formatında esnek veri saklama
- Automatic timestamps (created_at, updated_at)
- Unique constraint: (user_id, date)

## Lisans

MIT
