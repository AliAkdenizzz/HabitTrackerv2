# LifeOS (Habitat)

Kişisel yaşam takip uygulaması. Günlük uyku kalitesi, okuma alışkanlıkları, PPL antrenman programı, yüzme, vitamin takibi, beslenme/makro yönetimi, günlük rutinler ve ders çalışma düzenini tek bir yerde takip et. Tüm veriler PostgreSQL'de JSONB olarak saklanır; Claude CLI ile MCP server üzerinden doğal dilde sorgulama ve veri girişi yapılabilir.

**Stack:** Next.js 15 &bull; TypeScript &bull; PostgreSQL &bull; Tailwind CSS &bull; Shadcn UI &bull; Radix UI

---

## İçindekiler

- [Kurulum](#kurulum)
- [Tracker Detayları](#tracker-detayları)
- [Mimari](#mimari)
- [Veritabanı Şeması](#veritabanı-şeması)
- [MCP Server (Claude CLI)](#mcp-server-claude-cli-entegrasyonu)
- [Deployment](#deployment-vercel)
- [Proje Yapısı](#proje-yapısı)

---

## Kurulum

### Gereksinimler
- Node.js 18+
- PostgreSQL 14+

### 1. Bağımlılıkları yükle

```bash
npm install
```

### 2. Ortam değişkenleri

`.env.local` dosyası oluştur:

```env
DATABASE_URL=postgresql://kullanici:sifre@localhost:5432/lifeos
JWT_SECRET=gizli-anahtar              # Production'da mutlaka güçlü bir key kullan
JWT_EXPIRES_IN=7d                      # Opsiyonel, varsayılan 7 gün
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Veritabanı şemasını oluştur

```bash
psql -d lifeos -f database/schema.sql
```

### 4. Geliştirme sunucusunu başlat

```bash
npm run dev          # http://localhost:3000
npm run build        # Production build
npm start            # Production server
npm run lint         # ESLint
npm run format       # Prettier ile formatla
npm run format:check # Formatlama kontrolü (değişiklik yapmaz)
```

---

## Tracker Detayları

Her tracker iki katmanlı bir yapı izler:
- **Dashboard Kartı** (`components/trackers/*-card.tsx`): Özet metrikler ve detay sayfasına yönlendirme
- **Detay Sayfası** (`app/[tracker]/page.tsx`): Tüm giriş alanları ve ayrıntılı görünüm

### Uyku & Rejenerasyon (`/sleep`)

Uyku kalitesini Apple Watch / benzeri cihaz verileriyle takip eder.

| Alan | Tip | Açıklama |
|------|-----|----------|
| `time_in_bed` | dakika | Yatakta geçirilen süre |
| `total_sleep_time` | dakika | Toplam uyku süresi |
| `stage_awake` / `stage_rem` / `stage_core` / `stage_deep` | dakika | Uyku evresi süreleri |
| `sleep_score` | 0-100 | Genel uyku kalite puanı |
| `respiratory_rate` | solunum/dk | Solunum hızı |
| `spo2` | % | Kan oksijen saturasyonu |
| `wrist_temp` | °C | Bilek sıcaklığı |
| `avg_heart_rate` | bpm | Ortalama kalp atış hızı |
| `morning_energy_score` | 1-5 | Sabah enerji puanı |
| `sleep_improvement_note` | metin | İyileştirme notu |
| `tomorrow_sleep_time` | saat | Yarın hedef yatış saati |
| `tomorrow_plan` | metin | Yarınki plan özeti |
| `tomorrow_activities` | dizi | Yarınki planlanan aktiviteler (saat aralığı + renk) |

### Derin Okuma & Flow (`/book`)

Okuma seanslarını, kesintileri ve flow durumunu takip eder.

| Alan | Tip | Açıklama |
|------|-----|----------|
| `sessions` | dizi | Okuma seansları (isim + süre) |
| `session_night` | dakika | Gece okuma süresi |
| `interruptions_zk` / `fk` / `kk` | sayı | Kesinti türleri (zihinsel, fiziksel, konuşma) |
| `flow_recovery_count` | sayı | Flow'a dönüş sayısı |
| `flow_state_achieved` | boolean | Flow durumuna ulaşıldı mı? |
| `post_reading_mood` | 1-5 | Okuma sonrası ruh hali |
| `streak_target` / `current_streak` | dakika | Streak hedefi ve mevcut streak |
| `understanding` | metin | Anlama notu |
| `prediction` | metin | Tahmin/öngörü |
| `questions` | metin | Sorular |
| `unknown_words` | metin | Bilinmeyen kelimeler |
| `general_notes` | metin | Genel notlar |

### PPL Antrenman (`/sport`)

Push/Pull/Legs programını (Strength + Volume günleri) egzersiz bazında takip eder.

**Antrenman Tipleri:**

| Tip | İçerik |
|-----|--------|
| Push S | Incline Bench, Flat Bench, Landmine Press, Chest Fly, Lateral Raise, Triceps (8 egzersiz, 2'şer set) |
| Pull S | Barbell Curl, Lat Pulldown, Low Row, Cable Row, Preacher Curl (5 egzersiz, 2'şer set) |
| Legs S | Leg Extension, Zercher Squat (2 egzersiz, 2'şer set) |
| Legs D | Deadlift 1x1, Deadlift 1x3 |
| Push V | Smith Machine + Fly süper set, Cable Cross Over, Shoulder Press, Lateral Raise combo, Triceps (5 egzersiz, 3-6 set) |
| Pull V | Lat Pulldown + Row süper set, Row Machine, Low Row, Pull Over, Biceps Curl combo (6 egzersiz, 3-5 set) |
| Rest | Dinlenme günü |

| Alan | Tip | Açıklama |
|------|-----|----------|
| `workout_type` | enum | Yukarıdaki tiplerden biri |
| `set_quality` | 1-5 | Set kalite puanı |
| `performance_trend` | Düşük/Nötr/Yüksek | Performans trendi |
| `energy_focus` | 1-5 | Enerji ve odak puanı |
| `exercises` | Record | Egzersiz adı → set dizisi (reps, RPE, repsText) |
| `daily_steps` | sayı | Günlük adım sayısı |
| `step_target` | sayı | Adım hedefi (varsayılan 10.000) |
| `step_streak` | sayı | Hedefi tutturma serisi |

### Yüzme (`/swimming`)

| Alan | Tip | Açıklama |
|------|-----|----------|
| `attended` | boolean | Katılım durumu |
| `duration` | dakika | Yüzme süresi |
| `pre_swim_mood` | 1-5 | Yüzme öncesi ruh hali |
| `post_swim_mood` | 1-5 | Yüzme sonrası ruh hali |

### Beslenme & Kilo (`/diet`)

Öğün bazlı makro takibi ile sabah/akşam kilo kaydı.

| Alan | Tip | Açıklama |
|------|-----|----------|
| `weight_morning` / `weight_evening` | kg | Sabah ve akşam kilo |
| `daily_plan_adherence` | % | Günlük plana uyum |
| `meals` | dizi | Öğün listesi (aşağıya bakınız) |

**Öğün alanları:** `id`, `content` (yemek adı), `calories`, `time`, `amount`, `unit` (g/adet/porsiyon), `fat`, `carb`, `protein`

**Hızlı giriş formatı:**
```
miktar-birim-isim-yağ-karb-prot-kal
1-porsiyon-whey protein-0,3-1,6-19-86
```
Türkçe ondalık (virgül) ve standart (nokta) desteklenir. Basit format: `Yemek adı, kalori`

### Vitamin & Takviyeler (`/vitamin`)

| Alan | Tip | Açıklama |
|------|-----|----------|
| `adherence_score` | 0-100 | Uyumluluk puanı |
| `supplements` | dizi | Takviye listesi (isim, doz, saat, sabah/akşam) |

### Günlük Rutinler (`/routine`)

| Alan | Tip | Açıklama |
|------|-----|----------|
| `sabah` | RoutineItem | Sabah rutini (tamamlandı + not) |
| `gece` | RoutineItem | Gece rutini |
| `eveDonuş` | RoutineItem | Eve dönüş rutini |
| `makarna` | RoutineItem | Makarna rutini |
| `sc2` | RoutineItem | SC2 rutini |
| `canta` | BagChecklist | Çanta kontrol listesi (okul + spor) |

### Ders Çalışma (`/study`)

Döngüsel ders planı ile çalışma oturumlarını ve streak'i takip eder.

| Alan | Tip | Açıklama |
|------|-----|----------|
| `planned_subject` | metin | Bugün planlanmış ders |
| `sessions` | dizi | Oturumlar (ders, süre, tamamlandı mı) |
| `total_target_minutes` | dakika | Günlük hedef (varsayılan 120) |
| `focus_score` | 1-5 | Odaklanma puanı |
| `understanding_level` | 1-5 | Anlama seviyesi |
| `plan_order` | dizi | Ders planı sırası (döngüsel) |
| `current_plan_index` | sayı | Plandaki mevcut ders indexi |
| `notes` | metin | Günlük çalışma notları |
| `study_streak` | sayı | Ardışık çalışma günü serisi |

**Varsayılan ders planı sırası:**
Signal & Systems → Analysis of Algorithms II → Computer Architecture → Formal Languages & Automata → Operating Systems → System Simulation → Human Resource Management → Atatürk İlk. & İnkılap Trh II → Türk Dili II → Ekstra

---

## Mimari

### Veri Akışı

```
Kullanıcı → Web UI (Next.js) → Server Actions → PostgreSQL (JSONB)
                                                       ↑
         Claude CLI → MCP Server (stdio) ──────────────┘
```

- **Birincil depolama:** PostgreSQL — `daily_entries` tablosunda JSONB sütunu
- **Kimlik doğrulama (Web):** JWT ile HttpOnly cookie (7 gün, bcryptjs hash)
- **Kimlik doğrulama (MCP):** `MCP_USER_EMAIL` ile doğrudan DB erişimi
- **Sayfa mimarisi:** Dashboard özet kartları → `/[tracker]` detay sayfaları
- **UI dili:** Türkçe
- **Tema:** Koyu tema (siyah zemin, zinc/violet paleti), mobil-öncelikli (max-w-md)

### Versiyon Farkları

| Özellik | v1 (master) | v2 (v2 branch) |
|---------|-------------|-----------------|
| Veri işlemleri | REST API routes (`app/api/`) | Server Actions (`lib/actions/`) |
| Veri senkronizasyonu | `use-daily-data` hook + DB + localStorage | Per-page React state |
| Rota koruması | `middleware.ts` | Kaldırıldı (geliştirmede) |
| Testler | Unit + integration test suite | Kaldırıldı |

---

## Veritabanı Şeması

3 tablo, `database/schema.sql` dosyasında tanımlı:

### `users`
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | SERIAL PK | — |
| `email` | VARCHAR(255) UNIQUE | Kullanıcı emaili |
| `name` | VARCHAR(255) | Ad |
| `password_hash` | VARCHAR(255) | bcryptjs hash |
| `last_archived_at` | TIMESTAMP | Son arşivleme zamanı |
| `created_at` / `updated_at` | TIMESTAMP | Otomatik zaman damgaları |

### `daily_entries`
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | SERIAL PK | — |
| `user_id` | INTEGER FK → users | Kullanıcı referansı |
| `date` | DATE | Gün (YYYY-MM-DD) |
| `data` | JSONB | Tüm tracker verileri (DailyEntry) |
| UNIQUE | (user_id, date) | Günde tek kayıt |

**İndeksler:** `user_id`, `date`, `(user_id, date)` kompozit

### `data_archives`
| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | SERIAL PK | — |
| `user_id` | INTEGER FK | Kullanıcı referansı |
| `granularity` | VARCHAR(10) | `weekly` / `monthly` / `yearly` |
| `start_date` / `end_date` | DATE | Arşiv aralığı |
| `data` | JSONB | Arşivlenmiş veriler |
| UNIQUE | (user_id, granularity, start_date) | Tekil arşiv kaydı |

**Trigger:** `updated_at` sütunu her UPDATE'te otomatik güncellenir.

---

## MCP Server (Claude CLI Entegrasyonu)

`mcp/` dizininde bağımsız bir Node.js MCP server. Claude CLI üzerinden doğal dilde habit tracker verilerini okuma ve yazma imkanı sağlar. PostgreSQL'e doğrudan bağlanır (web uygulamasının auth'unu bypass eder).

### Kurulum

```bash
cd mcp
npm install
npm run build
```

### Yapılandırma

Proje kökündeki `.mcp.json` dosyasını düzenle:

```json
{
  "mcpServers": {
    "lifeos": {
      "command": "node",
      "args": ["mcp/build/index.js"],
      "env": {
        "MCP_USER_EMAIL": "senin@email.com"
      }
    }
  }
}
```

`DATABASE_URL` otomatik olarak proje kökündeki `.env.local` veya `.env` dosyasından okunur. Hem lokal PostgreSQL hem Vercel Postgres (Neon, SSL) desteklenir.

### Auto-Login

MCP server JWT kullanmaz. `MCP_USER_EMAIL` ile veritabanından kullanıcı bulur ve `user_id`'yi bellekte tutar. Sunucu başlatıldığında kullanıcı doğrulanır; bulunamazsa hata verir.

### Araçlar

#### `get_entry` — Günlük Veri Oku
| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| `date` | string | Evet | YYYY-MM-DD formatında tarih |

Belirtilen tarih için tam DailyEntry JSON'unu döndürür. Kayıt yoksa varsayılan değerlerle başlatılmış halini gösterir.

#### `save_entry` — Tam Entry Kaydet
| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| `date` | string | Evet | YYYY-MM-DD |
| `data` | object | Evet | Tam DailyEntry JSON (date hariç) |

Upsert mantığıyla çalışır (varsa günceller, yoksa oluşturur).

#### `update_tracker` — Tek Tracker Kısmi Güncelle
| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| `date` | string | Evet | YYYY-MM-DD |
| `tracker` | enum | Evet | `sleep` \| `book` \| `sport` \| `swimming` \| `diet` \| `vitamin` \| `routine` \| `study` |
| `fields` | object | Evet | Güncellenecek alanlar (partial merge) |

En kullanışlı araç. Mevcut veriyi okur, belirtilen alanları birleştirir ve kaydeder. Örnek: `sleep_score`'u değiştirmek için tüm entry'yi göndermeye gerek yok.

#### `list_entry_dates` — Kayıtlı Tarihleri Listele
| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| `limit` | number | Hayır | Maks tarih sayısı (varsayılan 30, maks 365) |
| `offset` | number | Hayır | Sayfalama |

En son tarihten eskiye doğru sıralı liste döner.

#### `get_summary` — İstatistik Özeti
| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| `start_date` | string | Evet | Aralık başı |
| `end_date` | string | Evet | Aralık sonu |
| `trackers` | string[] | Hayır | Filtre (boş = hepsi) |

Hesaplanan metrikler:
- **Uyku:** ortalama skor, toplam uyku, derin uyku, REM, sabah enerjisi
- **Kitap:** toplam okuma dakikası, günlük ortalama, flow günleri, ruh hali
- **Spor:** antrenman tipi dağılımı, set kalitesi, adım ortalaması, enerji
- **Yüzme:** toplam seans, ortalama süre, ruh hali deltası
- **Diyet:** ortalama kalori, ortalama kilo, plan uyumu
- **Vitamin:** ortalama uyumluluk puanı
- **Çalışma:** toplam dakika, günlük ortalama, odak puanı, anlama seviyesi

#### `add_meal` — Diyete Yemek Ekle
| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| `date` | string | Evet | YYYY-MM-DD |
| `content` | string | Evet | Yemek adı |
| `calories` | number | Evet | Kalori |
| `time` | string | Hayır | HH:MM (varsayılan şu anki saat) |
| `fat` | number | Hayır | Yağ (g) |
| `carb` | number | Hayır | Karbonhidrat (g) |
| `protein` | number | Hayır | Protein (g) |
| `amount` | number | Hayır | Miktar |
| `unit` | enum | Hayır | `g` \| `adet` \| `porsiyon` |

Mevcut öğün listesine ekler ve günlük toplam kaloriyi raporlar.

#### `log_study_session` — Çalışma Oturumu Kaydet
| Parametre | Tip | Zorunlu | Açıklama |
|-----------|-----|---------|----------|
| `date` | string | Evet | YYYY-MM-DD |
| `subject` | string | Evet | Ders adı |
| `minutes` | number | Evet | Süre (dakika) |
| `completed` | boolean | Hayır | Tamamlandı mı (varsayılan true) |

Mevcut oturum listesine ekler ve günlük toplam ile hedefe kalan süreyi raporlar.

### Örnek Kullanım

Bu proje dizininde Claude CLI açıkken:

```
"bu hafta kaç saat uyudum?"
→ get_summary: start=2026-03-18, end=2026-03-25, trackers=["sleep"]

"bugün ne yedim?"
→ get_entry: date=2026-03-25 → diet.meals listesi

"uyku skorumu 85 yap"
→ update_tracker: date=2026-03-25, tracker=sleep, fields={sleep_score: 85}

"öğle yemeği tavuk pilav 650 kalori 45g protein"
→ add_meal: date=2026-03-25, content="tavuk pilav", calories=650, protein=45

"algoritmalar 90 dakika çalıştım"
→ log_study_session: date=2026-03-25, subject="Analysis of Algorithms II", minutes=90

"son 30 günün kayıt tarihlerini göster"
→ list_entry_dates: limit=30

"bu ayki spor istatistiklerimi çıkar"
→ get_summary: start=2026-03-01, end=2026-03-25, trackers=["sport"]
```

### Teknik Detaylar

- `@modelcontextprotocol/sdk` ile stdio transport kullanır
- Tüm loglama `stderr`'e yazılır (stdout MCP JSON-RPC için ayrılmıştır)
- Zod ile input validation
- SIGINT/SIGTERM'de veritabanı bağlantısını temiz kapatır
- `.env.local` ve `.env` dosyalarından otomatik `dotenv` yükleme

---

## Deployment (Vercel)

### Adımlar

1. [Neon](https://neon.tech) üzerinde PostgreSQL veritabanı oluştur
2. Neon SQL Editor'den `database/schema.sql` içeriğini çalıştır
3. Vercel'de yeni proje oluştur → GitHub repo'yu bağla
4. Environment variables ekle:

| Değişken | Değer |
|----------|-------|
| `DATABASE_URL` | `postgresql://user:pass@host/db?sslmode=require` |
| `JWT_SECRET` | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` |

5. Deploy et → İlk kullanıcıyı Sign Up ile oluştur

### Sorun Giderme

| Sorun | Çözüm |
|-------|-------|
| Database connection failed | `DATABASE_URL`'e `?sslmode=require` ekle |
| JWT token invalid | `JWT_SECRET` env variable'ını kontrol et |
| Module not found | `npm install` çalıştır, tekrar deploy et |

---

## Proje Yapısı

```
PlanApp/
├── app/                        # Next.js App Router
│   ├── api/                    # REST API routes (v1)
│   │   ├── auth/               # signup, login, logout, me
│   │   └── entries/            # GET/POST entries, archive
│   ├── dashboard/page.tsx      # Ana dashboard (8 tracker kartı)
│   ├── sleep/page.tsx          # Uyku detay
│   ├── book/page.tsx           # Okuma detay
│   ├── sport/page.tsx          # Antrenman detay
│   ├── swimming/page.tsx       # Yüzme detay
│   ├── diet/page.tsx           # Diyet detay (makro tablo)
│   ├── vitamin/page.tsx        # Vitamin detay
│   ├── routine/page.tsx        # Rutin detay
│   ├── study/page.tsx          # Çalışma detay
│   ├── history/page.tsx        # Geçmiş kayıtlar
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Giriş / Kayıt sayfası
├── components/
│   ├── trackers/               # 8 tracker özet kartı (*-card.tsx)
│   ├── layout/                 # detail-page-layout.tsx
│   └── ui/                     # card, chip, counter, day-planner,
│                                 exercise-table, input-number, label,
│                                 rating-stars, slider, toast, toggle
├── database/
│   └── schema.sql              # Tüm tablolar + indeksler + triggerlar
├── lib/
│   ├── actions/auth.ts         # Server actions (v2): signup, login, logout, getCurrentUser
│   ├── auth.ts                 # JWT: hashPassword, verifyPassword, generateToken, verifyToken
│   ├── db.ts                   # PostgreSQL Pool bağlantısı
│   ├── initial-state.ts        # getInitialState() — varsayılan DailyEntry factory
│   ├── workout-programs.ts     # PPL egzersiz tanımları (Push S/V, Pull S/V, Legs S/D)
│   ├── formatters.ts           # Veri formatlama yardımcıları
│   └── utils.ts                # Genel yardımcılar
├── mcp/                        # Claude CLI MCP Server
│   ├── package.json            # Bağımsız paket (@modelcontextprotocol/sdk, pg, zod)
│   ├── tsconfig.json           # NodeNext module resolution
│   ├── src/
│   │   ├── index.ts            # Server başlatma, tool kayıtları, graceful shutdown
│   │   ├── db.ts               # Pool oluşturma (SSL auto-detect)
│   │   ├── user.ts             # Email ile kullanıcı çözümleme
│   │   ├── types.ts            # DailyEntry + alt tipler (types/index.ts kopyası)
│   │   ├── initial-state.ts    # Varsayılan state factory
│   │   └── tools/
│   │       ├── get-entry.ts    # get_entry
│   │       ├── save-entry.ts   # save_entry
│   │       ├── update-tracker.ts # update_tracker (partial merge)
│   │       ├── list-dates.ts   # list_entry_dates
│   │       ├── get-summary.ts  # get_summary (istatistik hesaplama)
│   │       ├── add-meal.ts     # add_meal
│   │       └── log-study.ts    # log_study_session
│   └── build/                  # Derlenmiş JS çıktısı (gitignored)
├── types/
│   └── index.ts                # Tüm TypeScript tip tanımları
├── .mcp.json                   # Claude CLI MCP yapılandırması
├── .env.local                  # Ortam değişkenleri (gitignored)
└── middleware.ts               # Rota koruması (v1)
```

---

## Branches

| Branch | Açıklama |
|--------|----------|
| `master` | v1 — REST API routes, middleware, DB + localStorage sync, test suite |
| `v2` | v2 — Server actions mimarisine geçiş (geliştirme aşamasında) |

## Lisans

MIT
