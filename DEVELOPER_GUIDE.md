# Developer Guide for URL Shortener

This guide explains how to set up, run, and use the URL shortener project in a local development environment.

---

## 1️⃣ Prerequisites

Make sure you have installed:

* **Node.js** (v18+ recommended)
* **npm**
* **Docker Desktop** (with Docker Compose)
* **Git**

---

## 2️⃣ Clone the Repository

```bash
git clone <your-repo-url>
cd url-shortener
```

---

## 3️⃣ Setup Environment Variables

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Edit `.env` if needed (ensure `DATABASE_URL`, `REDIS_URL`, `BASE_URL` are correct for your local Docker setup):

```ini
PORT=3000
DATABASE_URL="postgresql://urlshortener:secretpassword@localhost:5432/urlshortenerdb?schema=public"
REDIS_URL=redis://localhost:6379
BASE_URL=http://localhost:3000
NODE_ENV=development
```

---

## 4️⃣ Start Docker Containers

```bash
docker compose up -d
```

* Starts **Postgres** and **Redis** in the background.
* Verify containers:

```bash
docker ps
```

* If port conflicts occur (e.g., 5432 in use), either stop your local Postgres or change the port mapping in `docker-compose.yml`.

---

## 5️⃣ Install Dependencies

```bash
npm install
```

---

## 6️⃣ Generate Prisma Client & Run Migration

```bash
npx prisma generate
npx prisma migrate dev --name init
```

* This will create tables in Postgres based on `prisma/schema.prisma`.
* Verify tables by connecting to Postgres:

```bash
docker compose exec postgres psql -U urlshortener -d urlshortenerdb
\d
```

---

## 7️⃣ Start Server & Worker

### Start Node.js server

```bash
npm run dev
```

* Server listens on `PORT` defined in `.env` (default 3000)

### Start Analytics Worker (optional, separate terminal)

```bash
npm run dev:worker
```

* Processes click events asynchronously for analytics

---

## 8️⃣ Test API Endpoints

### Shorten URL

```bash
curl -X POST http://localhost:3000/api/v1/shorten \
-H "Content-Type: application/json" \
-d '{"url":"https://example.com"}'
```

* Response: `shortUrl` for redirection

### Redirect URL

* Open in browser: `http://localhost:3000/<shortCode>`
* Redirects to original URL and logs click

### Health Check

```bash
curl http://localhost:3000/health
```

* Response: `{ "ok": true }`

---

## 9️⃣ Redis Usage

### Connect to Redis CLI

```bash
docker compose exec redis redis-cli
```

* Cached URLs: `link:<shortCode>`
* Click counts: `link:clicks`
* Event queue: `events`

---

## 10️⃣ Stop Services

### Stop server & worker

* Press **Ctrl + C** in their terminals

### Stop Docker containers

```bash
docker compose down
```

* Add `-v` to remove volumes if needed:

```bash
docker compose down -v
```

---

## 11️⃣ Notes for Developers

* Always start Docker **before** the Node.js server.
* Run Prisma migrations whenever `prisma/schema.prisma` changes.
* Redis caching improves redirect speed and handles click event queue.
* Rate limiter is active to prevent abuse (default 60 requests/min per IP).
* To debug: check server logs, worker logs, Postgres tables (`psql`), and Redis keys (`redis-cli`).
* Use separate terminals for server and worker for local development.

---

## 12️⃣ Useful Commands Summary

| Command                                                               | Description                       |
| --------------------------------------------------------------------- | --------------------------------- |
| `docker compose up -d`                                                | Start Postgres + Redis containers |
| `docker compose ps`                                                   | Check running containers          |
| `npm install`                                                         | Install Node dependencies         |
| `npx prisma generate`                                                 | Generate Prisma client            |
| `npx prisma migrate dev --name init`                                  | Run DB migrations                 |
| `npm run dev`                                                         | Start Node.js server              |
| `npm run dev:worker`                                                  | Start analytics worker            |
| `docker compose down`                                                 | Stop all containers               |
| `docker compose down -v`                                              | Stop and remove volumes           |
| `docker compose exec postgres psql -U urlshortener -d urlshortenerdb` | Connect to Postgres               |
| `docker compose exec redis redis-cli`                                 | Connect to Redis CLI              |
