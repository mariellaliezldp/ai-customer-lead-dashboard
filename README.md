# 🚀 AI Customer & Lead Management Dashboard

A full-stack enterprise lead management and CRM dashboard built with **React**, **TypeScript**, **Tailwind CSS**, **Node.js/Express**, **PostgreSQL**, and **Google Gemini AI**.

---

## 🏛️ Architecture Overview

The application adopts a clean, layered full-stack architecture that strictly isolates client interfaces, business logic, API routes, database access, and AI services.

```
┌────────────────────────────────────────────────────────┐
│               Frontend (React 19 + Vite)               │
│  - Pipeline Overview & Metrics (StatsOverview)         │
│  - Customer Search & Filter Controller                 │
│  - Table / Card Layout Grid Views                      │
│  - Customer Detail Modal & Gemini Intelligence Gauge   │
│  - Add/Edit Customer Lead Modals with Validation       │
└───────────────────────────┬────────────────────────────┘
                            │  HTTP JSON / REST API
┌───────────────────────────▼────────────────────────────┐
│              Backend REST API (Express + TS)           │
│  - GET    /api/customers        (Search, Filter, Sort) │
│  - GET    /api/customers/:id    (Retrieve Lead)        │
│  - POST   /api/customers        (Create Lead - Zod)    │
│  - PUT    /api/customers/:id    (Update Lead - Zod)    │
│  - DELETE /api/customers/:id    (Delete Lead)          │
│  - POST   /api/customers/:id/summary (Gemini AI Intel) │
│  - GET    /api/health           (System Diagnostics)   │
└─────────────┬────────────────────────────┬─────────────┘
              │                            │
┌─────────────▼───────────────┐ ┌──────────▼─────────────┐
│    PostgreSQL Database      │ │  Google Gemini 3.7 AI  │
│  - Customers Table Schema   │ │  - Structured JSON     │
│  - Indexes (email, company) │ │  - Deal Health Score   │
│  - Cloud SQL / Connection   │ │  - Next Sales Actions  │
└─────────────────────────────┘ └────────────────────────┘
```

---

## ✨ Features

- **Full CRUD Lead Management**: Create, read, search, update, and delete customer records with instant visual feedback and toast alerts.
- **Dynamic Search & Filtering**: Multi-field full-text search across customer name, company, email, and discovery notes, plus one-click pipeline stage pills (`New`, `Contacted`, `Qualified`, `Proposal`, `Won`, `Lost`).
- **Gemini AI Lead Intelligence**: Analyzes customer conversation notes and stage viability to produce structured executive briefs, sentiment classifications, deal health scores (0–100), and recommended next sales actions.
- **Enterprise Input Validation**: Strict client and server-side validation using **Zod** (email format, string lengths, valid enum states).
- **PostgreSQL / Cloud SQL Ready**: Built with parameterized SQL queries, connection pooling via `pg.Pool`, index optimizations, and seamless fallback for immediate preview environments.
- **Automated API Testing**: Built-in test suite (`npm test`) covering CRUD, edge cases, 404 handling, invalid inputs, and AI summaries.

---

## 🗄️ Database Schema

The customer table schema is defined in `server/db/schema.sql`:

```sql
CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(64) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) DEFAULT '',
    company VARCHAR(150) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'New',
    notes TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_customers_email ON customers (email);
CREATE INDEX IF NOT EXISTS idx_customers_company ON customers (company);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers (status);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers (created_at DESC);
```

---

## ⚙️ Local Development & Setup

### 1. Prerequisites
- Node.js 18+ or 20+
- npm or yarn

### 2. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Fill in your secrets:
```env
GEMINI_API_KEY="your-gemini-api-key"
SQL_HOST="127.0.0.1"
SQL_PORT="5432"
SQL_DB_NAME="customer_leads"
SQL_USER="postgres"
SQL_PASSWORD="your_password"
# Or provide a direct DATABASE_URL
# DATABASE_URL="postgres://postgres:password@localhost:5432/customer_leads"
```

### 3. Install & Start Server
```bash
npm install
npm run dev
```
The server will boot on `http://localhost:3000`.

---

## 🧪 Running Automated Tests

Run the built-in end-to-end API test suite:
```bash
npm test
```

This verifies:
1. System Health endpoint (`GET /api/health`)
2. Customer listing and retrieval (`GET /api/customers`)
3. Search and status filters (`GET /api/customers?search=...&status=...`)
4. Customer creation (`POST /api/customers`)
5. Input validation error formatting on invalid inputs (`400 Bad Request`)
6. Customer retrieval by ID and 404 responses (`GET /api/customers/:id`)
7. Customer update operations (`PUT /api/customers/:id`)
8. Gemini AI Lead Summary endpoint (`POST /api/customers/:id/summary`)
9. Customer deletion and verification (`DELETE /api/customers/:id`)

---

## ☁️ Google Cloud & Production Deployment

### 1. Deploying to Google Cloud Run
Build the container and deploy to Cloud Run:

```bash
# Build the production bundle
npm run build

# Deploy directly using Google Cloud SDK
gcloud run deploy customer-leads-dashboard \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY="your-gemini-key" \
  --set-cloudsql-instances "PROJECT_ID:REGION:INSTANCE_NAME"
```

### 2. Production PostgreSQL with Cloud SQL
When deploying to Cloud Run with Cloud SQL:
1. Create a Cloud SQL PostgreSQL instance:
   ```bash
   gcloud sql instances create customer-db \
     --database-version=POSTGRES_15 \
     --tier=db-f1-micro \
     --region=us-central1
   ```
2. Create the database and user:
   ```bash
   gcloud sql databases create customer_leads --instance=customer-db
   gcloud sql users set-password postgres --instance=customer-db --prompt-for-password
   ```
3. Run the schema migrations using `server/db/schema.sql` via `psql` or Cloud Shell.
4. Attach Cloud SQL connection to Cloud Run via `--add-cloudsql-instances` and Unix socket host `/cloudsql/PROJECT_ID:REGION:INSTANCE_NAME`.

---

## 🔒 Security Best Practices Implemented

- **No Client-Side Secrets**: All Gemini API calls and database connections reside exclusively on the Node.js/Express backend (`server/`).
- **Input Sanitization & Validation**: Requests are validated against Zod schemas before reaching the database.
- **SQL Injection Prevention**: All queries use parameterized statements (`$1, $2, ...`).
- **Database Error Masking**: Internal SQL driver tracebacks are caught and masked with sanitized user-friendly error codes.
