# 🎓 CertifyHub — Bulk Certificate Generation Platform

A full-stack app for running an event, adding participants in bulk, and generating a
personalized PDF certificate for every one of them as a **background job with live progress**.
Each certificate gets a unique code that anyone can use to **verify and download it publicly**
— no login required.

Built with **NestJS + Angular + PostgreSQL-compatible TypeORM**, the same stack used for
production systems like insurance policy platforms and learner management systems — RBAC,
background job processing, scheduled cron cleanup, and PDF generation.

**Runs with zero external services** — SQLite by default, no Docker, no Redis. Just `npm install`.

## ✨ Features

- **JWT auth with RBAC** — Admin / Staff roles, enforced via guards (Admin-only delete)
- **Bulk participant intake** — add dozens of people to an event in one request
- **Background PDF generation** — an in-memory job queue processes certificates
  asynchronously with live progress (`3 / 40 done`), the same pattern a BullMQ + Redis
  consumer would use — swapping in real Redis later is a drop-in change
- **Public certificate verification** — anyone with a code can check status and download,
  no account needed
- **Scheduled cron job** — download links auto-expire 30 days after generation
- **Automated tests** (Jest + Supertest) covering the full flow: register → login → RBAC →
  bulk add → background job → poll to completion → public download

## 🏗️ Architecture

```mermaid
flowchart LR
    A[Angular Admin UI] -->|JWT| B[NestJS API]
    B --> C[(SQLite / PostgreSQL via TypeORM)]
    B -->|enqueue| D[In-memory Job Queue]
    D -->|generate| E[PDFKit]
    E -->|write| F[(Certificate PDF)]
    G[Public Verify Page] -->|no auth| B
    H[Cron: nightly] -->|expire old links| C
```

## 🚀 Quick start

**Backend** (http://localhost:3000):
```bash
cd backend
npm install
npm run start:dev
```

**Frontend** (http://localhost:4200):
```bash
cd frontend
npm install
npm start
```

Open **http://localhost:4200/register**, create an account, create an event, paste a few
participants (`Name, email@example.com` per line), and click **Generate certificates**.

## 🧪 Run the backend tests
```bash
cd backend
npm test
```

## 🧰 Tech stack
**Backend:** NestJS · TypeORM · SQLite (PostgreSQL-ready) · JWT · bcrypt · `@nestjs/schedule`
(cron) · PDFKit · Jest/Supertest
**Frontend:** Angular 19 (standalone components + signals) · RxJS · reactive forms

## ⚙️ Use PostgreSQL instead of SQLite
```bash
# backend/.env
DATABASE_PATH=postgresql://user:pass@localhost:5432/certifyhub
```
(swap the TypeORM `type` in `src/app.module.ts` from `better-sqlite3` to `postgres` and add
the `pg` driver)

---
Built by Chandragrace S · schandragraceup1810@gmail.com
