# Upwork Clone - Gig-First Freelancer Marketplace

Bu proje, Upwork tarzı is talebi/teklif akislarini ve Fiverr/Bionluk tarzı gig/paket satis deneyimini ayni MERN monorepo icinde birlestiren freelance marketplace uygulamasidir.

Ana hedef; kullanicilarin gigleri, freelancer profillerini, kategorileri, is taleplerini, yorumlari, review/rating akislarini, mesajlari, odemeleri ve sozlesmeleri tek bir full-stack mimari uzerinden yonetebilmesidir.

## Kisa Ozet

- `apps/client`: React + Vite frontend uygulamasi.
- `apps/server`: Express + Mongoose REST API.
- `packages/shared`: Client ve server tarafinda ortak kullanilan role, permission ve platform sabitleri.
- Frontend gig-first marketplace deneyimine odaklanir.
- Backend controller, service, repository, model, route ve validation katmanlariyla moduler tasarlanmistir.
- Auth sistemi JWT access token, refresh token, secure cookie destegi ve token refresh akisi kullanir.
- Role sistemi su an bilerek tek genel `user` rolune sadeleştirilmistir; tum permissionlar bu kullaniciya verilir.

## Teknoloji Stack

**Frontend**
- React 18
- Vite
- React Router
- TanStack Query
- Zustand
- React Hook Form
- Zod
- Tailwind CSS

**Backend**
- Node.js
- Express
- MongoDB
- Mongoose
- JWT
- Zod validation
- Socket.io altyapisi
- Helmet, CORS, rate limiting

**Monorepo**
- npm workspaces
- `apps/*`
- `packages/*`

## Proje Yapisi

```text
upwork-clone/
  apps/
    client/
      src/
        app/
        features/
        shared/
        state/
    server/
      src/
        config/
        database/
        docs/
        events/
        jobs/
        middlewares/
        models/
        modules/
        routes/
        sockets/
        utils/
  packages/
    shared/
      src/
        constants/
```

## Ana Moduller

### Marketplace

Uygulama gig-first olacak sekilde tasarlanmistir. Ana sayfa ve public listeleme deneyimi gig kartlari, freelancer kartlari ve kategori vitrinleri uzerinden ilerler.

Desteklenen public alanlar:
- Home page
- Gigs listing
- Gig detail
- Freelancer listing
- Freelancer profile
- Job Requests / Projects
- Category filtering

### Gigs

Gig sistemi Fiverr/Bionluk benzeri hazir hizmet akisidir.

Desteklenen ozellikler:
- Gig listeleme
- Gig detay sayfasi
- Basic, Standard, Premium paket yapisi
- Baslangic fiyati
- Teslim suresi
- Review listesi
- Comment section
- Checkout yonlendirmesi
- Seller profile baglantisi

### Job Requests

Projects modulu Upwork benzeri is talebi mantigiyla korunur.

Desteklenen ozellikler:
- Job feed
- Job detail
- Job create/publish
- Proposal/apply akisi
- Client bilgileri
- Client history bolumu
- Save/flag gibi marketplace aksiyonlari icin altyapi

### Categories

Kategori sistemi gig, job ve marketplace filtrelerinin temel taxonomy yapisidir.

Category modeli sunlari destekler:
- `name`
- `slug`
- `description`
- `icon`
- `imageUrl`
- `parentId`
- `type`
- `sortOrder`
- `isActive`
- `metadata`

Category management ekraninda create, update ve archive akisleri bulunur.

### Comments

Comment sistemi review sisteminden ayridir. Review sadece completed contract/order sonrasinda rating icin kullanilir; comment ise gig, freelancer ve category sayfalarinda genel kullanici yorumu olarak calisir.

Desteklenen entity tipleri:
- `gig`
- `freelancer`
- `category`

Comment ozellikleri:
- Public comment listeleme
- Authenticated comment create
- Comment update
- Soft delete/archive
- Field-level validation error
- Rate limit
- Audit log
- Notification altyapisi
- Reusable `CommentSection`

Backend endpointleri:

```text
GET    /api/v1/comments/:entityType/:entityId
POST   /api/v1/comments
PATCH  /api/v1/comments/:commentId
DELETE /api/v1/comments/:commentId
```

### Reviews

Review sistemi completed contract/order sonrasi calisir. Kullanici sadece tamamlanmis bir sozlesme veya gig order icin review gonderebilir.

Review ozellikleri:
- Review opportunity listeleme
- Review submit
- Duplicate review engelleme
- Gig review listesi
- Freelancer profile review listesi
- Private feedback gizleme
- `ratingAverage` ve `reviewCount` guncelleme
- Profile rating metriklerini guncelleme

Backend endpointleri:

```text
GET  /api/v1/reviews/me
GET  /api/v1/reviews/opportunities
GET  /api/v1/reviews/user/:userId
GET  /api/v1/reviews/gig/:gigId
POST /api/v1/reviews
```

### Contracts and Payments

Contract modulu gig order veya project proposal sonrasinda sozlesme olusturmak icin kullanilir.

Desteklenen akislar:
- Contract detail
- Active/completed state transition
- Escrow release simülasyonu
- Checkout sonucu contract olusturma
- Review akisini baslatmak icin completed state

### Messages and Notifications

Mesajlasma ve notification modulleri marketplace akislarina baglanacak sekilde hazirlanmistir.

Kullanim alanlari:
- Seller mesajlasma
- Contract/gig context
- Review/comment bildirimleri
- System alert

## Kurulum

1. Bagimliliklari yukle:

```bash
npm install
```

2. Environment dosyalarini olustur:

```bash
cp apps/server/.env.example apps/server/.env
cp apps/client/.env.example apps/client/.env
```

3. `apps/server/.env` icinde gerekli degerleri kontrol et:

```env
PORT=5001
HOST=127.0.0.1
CLIENT_URL=http://localhost:5173
CLIENT_URLS=http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174
MONGODB_URI=mongodb://127.0.0.1:27017/freelancer-marketplace
JWT_ACCESS_SECRET=change-me-access-secret
JWT_REFRESH_SECRET=change-me-refresh-secret
COOKIE_SECURE=false
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=200
SWAGGER_SERVER_URL=http://localhost:5001
NODE_ENV=development
```

4. `apps/client/.env` icinde API adresini kontrol et:

```env
VITE_API_BASE_URL=http://127.0.0.1:5001/api/v1
```

5. Uygulamayi baslat:

```bash
npm run dev
```

Varsayilan adresler:

```text
Frontend: http://localhost:5173
Backend:  http://127.0.0.1:5001/api/v1
Health:   http://127.0.0.1:5001/api/v1/health
Docs:     http://127.0.0.1:5001/api/v1/docs
```

## Scriptler

Root seviyesinde:

```bash
npm run dev
npm run dev:client
npm run dev:server
npm run build
npm run lint
```

Workspace bazli:

```bash
npm run dev --workspace client
npm run dev --workspace server
npm run build --workspace client
npm run build --workspace server
npm run build --workspace @upwork-clone/shared
```

## API Standartlari

Backend response formati:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "errors": null,
  "meta": null,
  "pagination": null,
  "timestamp": "2026-05-03T00:00:00.000Z"
}
```

Validation hatalari field bazli doner:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "fieldErrors": {
      "body": "Comment must be at least 2 characters."
    },
    "details": []
  }
}
```

Frontend `httpClient` bu hatalari `error.fieldErrors` olarak yakalar.

## Onemli API Endpointleri

```text
Auth:
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
GET  /api/v1/auth/me

Gigs:
GET  /api/v1/gigs
GET  /api/v1/gigs/:gigId
POST /api/v1/gigs/:gigId/purchase

Projects / Jobs:
GET  /api/v1/projects
GET  /api/v1/projects/:projectId
POST /api/v1/projects

Categories:
GET    /api/v1/categories
GET    /api/v1/categories/:categoryId
POST   /api/v1/categories
PATCH  /api/v1/categories/:categoryId
DELETE /api/v1/categories/:categoryId

Comments:
GET    /api/v1/comments/:entityType/:entityId
POST   /api/v1/comments
PATCH  /api/v1/comments/:commentId
DELETE /api/v1/comments/:commentId

Reviews:
GET  /api/v1/reviews/me
GET  /api/v1/reviews/opportunities
GET  /api/v1/reviews/user/:userId
GET  /api/v1/reviews/gig/:gigId
POST /api/v1/reviews

Contracts:
GET  /api/v1/contracts/:contractId
POST /api/v1/contracts/:contractId/complete

Messages:
GET  /api/v1/messages
POST /api/v1/messages

Notifications:
GET /api/v1/notifications
```

## Frontend Veri Akisi

Frontend server state icin TanStack Query kullanir.

Ornek query key stratejileri:

```text
["gigs", "list", filters]
["gig", "detail", gigId]
["profiles", "list", filters]
["profile", "public", profileId]
["reviews", "gig", gigId]
["reviews", "opportunities"]
["comments", entityType, entityId]
["categories", "list", filters]
```

Mutation sonrasi ilgili query cache invalidate edilir.

Ornek:
- Comment create sonrasi `["comments", entityType, entityId]`
- Review submit sonrasi `reviews`, `gig`, `gigs`, `profile`, `profiles`, `home`
- Category create/update/delete sonrasi `categories`

## Seed Data

Seed payloadlari su dosyada tutulur:

```text
apps/server/src/database/seed-data.js
```

Bu dosya otomatik insert calistirmaz. Demo veri, test scriptleri veya migration akislari icin kaynak payload olarak kullanilir.

Seed kapsaminda sunlar vardir:
- Demo users
- Categories
- Skills
- Freelancer profile
- Client profile
- Projects
- Gigs
- Proposals
- Contracts
- Payments
- Wallet
- Messages
- Reviews
- Comments
- Reports

## Siklikla Karsilasilan Sorunlar

### CORS hatasi

Belirti:

```text
No Access-Control-Allow-Origin header is present
```

Cozum:
- Server `.env` icindeki `CLIENT_URLS` degerine frontend portunu ekle.
- Vite bazen `5173`, bazen `5174` kullanabilir.
- Server yeniden baslat.

### Port already in use

Belirti:

```text
EADDRINUSE: address already in use 127.0.0.1:5001
```

Cozum:
- Ayni portta calisan eski backend surecini kapat.
- Sadece frontend calistirmak icin `npm run dev:client` kullan.
- Sadece backend calistirmak icin `npm run dev:server` kullan.

### Validation failed

Genelde frontend payload ile backend Zod schema uyusmadiginda olur.

Kontrol et:
- ObjectId alanlari 24 karakter MongoDB ObjectId formatinda mi?
- Required alanlar bos mu?
- `entityType` enum degeri dogru mu?
- Form payload backend schema ile ayni alan adlarini mi kullaniyor?

### Review opportunity gorunmuyor

Review sadece completed contract/order icin olusur.

Kontrol et:
- Contract status `completed` mi?
- Ayni contract icin daha once review gonderildi mi?
- Kullanici contract participant mi?

### Rate limit

Belirti:

```text
Too many API requests
```

Cozum:
- Kisa sure bekle veya dev server'i yeniden baslat.
- `.env` icindeki `RATE_LIMIT_MAX_REQUESTS` degerini development icin artirabilirsin.

## Guvenlik Notlari

- Gercek JWT secret ve MongoDB connection string degerleri repoya commit edilmemelidir.
- `.env.example` production secret icermemelidir.
- Production ortaminda `COOKIE_SECURE=true` kullanilmalidir.
- Payment, payout ve escrow akislarinda gercek provider webhook dogrulamasi zorunludur.

## Build Dogrulama

Tum workspace paketlerini derlemek icin:

```bash
npm run build
```

Beklenen sonuc:

```text
shared build complete
server build complete
vite build success
```

## Gelistirme Notlari

- Backend is kurallari service katmaninda tutulmalidir.
- Controller katmani sadece request/response yonetmelidir.
- Repository katmani database sorgularini soyutlamalidir.
- Frontend API cagirilari `httpClient` uzerinden yapilmalidir.
- Hardcoded mock data kullanmak yerine backend bos ise empty state gosterilmelidir.
- Review ve comment domainleri karistirilmamalidir.
- Comment genel sayfa yorumu, review ise completed contract sonrasi rating kaydidir.

## Mevcut Durum

Bu repo su anda gig-first freelance marketplace icin calisan bir temel sunar:

- Gig vitrini
- Freelancer profilleri
- Category management
- Job request akislarinin korunmasi
- Review/rating sistemi
- Comment sistemi
- Contract ve checkout akislari
- Auth ve token refresh
- Admin/moderation altyapisi
- Production'a yakin moduler backend mimarisi

