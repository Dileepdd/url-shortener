# URL Shortener (Node.js + TypeScript + Prisma + Postgres + Redis)

A production-ready URL shortener API inspired by TinyURL/Bitly.

---

## Features

- Shorten URLs with random or custom alias
- Redirect short URLs to original URLs
- Click analytics with Redis and Postgres
- Redis caching for fast redirects
- Rate limiting (60 requests per minute)
- Express + TypeScript backend
- Prisma ORM for Postgres
- Dockerized Postgres + Redis
- Async analytics worker

---

## Project Structure

```
url-shortener/
├─ src/
│  ├─ server.ts          # Entry point
│  ├─ app.ts             # Express app
│  ├─ routes/            # API routes
│  │  ├─ shorten.ts      # Shorten URL
│  │  └─ redirect.ts     # Redirect URL
│  ├─ db/
│  │  └─ index.ts        # Prisma client
│  ├─ cache/
│  │  └─ redis.ts        # Redis client
│  ├─ utils/
│  │  ├─ base62.ts       # Base62 encoder
│  │  └─ url.ts          # URL validator
│  ├─ workers/
│  │  └─ analytics.ts    # Async click analytics
│  └─ middleware/
│     └─ rateLimiter.ts  # Express rate limiter
├─ prisma/
│  └─ schema.prisma      # Prisma schema
├─ migrations/           # Prisma migrations
├─ .env.example          # Example environment variables
├─ package.json
├─ tsconfig.json
├─ Dockerfile
└─ docker-compose.yml
```

---

## Environment Variables

Create a `.env` file from `.env.example`:

```ini
PORT=3000
DATABASE_URL="postgresql://urlshortener:secretpassword@localhost:5432/urlshortenerdb?schema=public"
REDIS_URL=redis://localhost:6379
BASE_URL=http://localhost:3000
NODE_ENV=development
```

---

## Setup & Run (macOS)

### 1. Start Docker (Postgres + Redis)
```bash
docker compose up -d
```

### 2. Install dependencies
```bash
npm install
```

### 3. Generate Prisma client & run migration
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Start Node.js server
```bash
npm run dev
```

### 5. Start analytics worker (optional)
```bash
npm run dev:worker
```

---

## API Endpoints

### 1. Shorten URL
**POST** `/api/v1/shorten`

**Body:**
```json
{
  "url": "https://example.com",
  "customAlias": "myalias"  // optional
}
```

**Response:**
```json
{
  "shortUrl": "http://localhost:3000/abc123"
}
```

### 2. Redirect
**GET** `/:shortCode`
- Redirects to the original URL
- Records click in Redis & Postgres

### 3. Health Check
**GET** `/health`
```json
{ "ok": true }
```

---

## Database (Postgres)

- Connect to Postgres:
```bash
docker compose exec postgres psql -U urlshortener -d urlshortenerdb
```

- List tables:
```sql
\d
```

- Check Url table:
```sql
SELECT * FROM "Url";
```

---

## Redis (cache & analytics)

- Connect to Redis:
```bash
docker compose exec redis redis-cli
```
- Cached URLs: `link:<shortCode>`
- Click counts: `link:clicks`
- Event list: `events`

---

## Terminate Everything

### Stop server & worker
- Press **Ctrl + C** in terminal

### Stop Docker containers
```bash
docker compose down
```
- Add `-v` to remove all volumes (DB will be lost):
```bash
docker compose down -v
```

---

## Notes

- Always start Docker first, then server, then worker
- Redis improves redirect performance and stores click events temporarily
- Prisma migrations must run whenever schema changes
- Rate limiter protects API from abuse

---

## References
- [Prisma Documentation](https://www.prisma.io/docs/)
- [ioredis](https://github.com/luin/ioredis)
- [Express Rate Limit](https://www.npmjs.com/package/express-rate-limit)
- [NanoID](https://github.com/ai/nanoid)

