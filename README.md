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

### Vercel'e Deploy Etme (Adım Adım)

#### 1. PostgreSQL Veritabanı Hazırlama

Önce bir PostgreSQL veritabanı oluşturun. Önerilen sağlayıcılar:

- **Neon** (Önerilen - Serverless PostgreSQL, ücretsiz tier): https://neon.tech
- **Vercel Postgres** (Vercel ile entegre)
- **Railway** (Kolay setup): https://railway.app
- **Render** (Ücretsiz tier): https://render.com

**Neon ile Kurulum:**
1. https://neon.tech adresine gidin ve hesap oluşturun
2. "New Project" tıklayın ve isim verin (örn: lifeos-db)
3. Connection string'i kopyalayın (postgresql://...)
4. Neon Console'da SQL Editor'ü açın
5. `database/schema.sql` dosyasının içeriğini yapıştırıp çalıştırın

#### 2. GitHub Repository Oluşturma

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/kullanici-adiniz/proje-adiniz.git
git push -u origin main
```

#### 3. Vercel'e Deploy

1. **Vercel'e Giriş Yapın**: https://vercel.com
2. **New Project** butonuna tıklayın
3. GitHub repository'nizi seçin
4. **Framework Preset**: Next.js (otomatik algılanmalı)
5. **Build Settings**: Default ayarları kullanın

#### 4. Environment Variables Ekleme

Vercel dashboard'da **Settings > Environment Variables** bölümüne gidin ve ekleyin:

| Variable | Value | Örnek |
|----------|-------|-------|
| `DATABASE_URL` | PostgreSQL bağlantı string'i | `postgresql://user:pass@host/db?sslmode=require` |
| `JWT_SECRET` | Güçlü bir random string | `openssl rand -base64 32` ile oluşturun |
| `NEXT_PUBLIC_APP_URL` | Vercel domain'iniz | `https://your-app.vercel.app` |

**JWT_SECRET Oluşturma:**
```bash
# Terminal'de çalıştırın:
openssl rand -base64 32
# veya Node.js ile:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### 5. Deploy Etme

1. **Deploy** butonuna tıklayın
2. Build başarılı olduğunda domain'inizi görürsünüz
3. Domain'e tıklayarak uygulamanızı açın

#### 6. İlk Kullanıcı Oluşturma

1. Deploy edilen uygulamanıza gidin
2. Sağ üstteki **Sign Up** butonuna tıklayın
3. Email, isim ve şifrenizi girin
4. Kayıt olduktan sonra otomatik login olacaksınız

### Vercel CLI ile Deploy (Alternatif)

```bash
# Vercel CLI'yi yükleyin
npm i -g vercel

# Login olun
vercel login

# Deploy edin
vercel

# Environment variables ekleyin
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel env add NEXT_PUBLIC_APP_URL

# Production'a deploy
vercel --prod
```

### Deployment Sonrası Kontroller

- ✅ Anasayfaya erişebiliyor musunuz?
- ✅ Sign up/login çalışıyor mu?
- ✅ Dashboard verilerini gösteriyor mu?
- ✅ PostgreSQL bağlantısı aktif mi?

### Troubleshooting

**Problem**: "Database connection failed"
- **Çözüm**: `DATABASE_URL` environment variable'ını kontrol edin. SSL gerektiren veritabanları için `?sslmode=require` ekleyin.

**Problem**: "JWT token invalid"
- **Çözüm**: `JWT_SECRET` environment variable'ını eklediğinizden emin olun.

**Problem**: "Module not found" hatası
- **Çözüm**: `npm install` komutunu çalıştırın ve tekrar deploy edin.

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
