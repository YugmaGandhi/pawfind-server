# 🐾 Pet Adoption Management System API

A production-ready REST API for managing pet adoptions, built with **Node.js**, **Express**, **PostgreSQL**, and **Prisma ORM**.

---

## ✨ Features

- **JWT Authentication** with role-based access control (`USER` / `ADMIN`)
- **Pet Management** — Create, read, update, delete pets with optional photo URLs
- **Smart Pet Listing** — Search by name/breed, filter by species/breed/age, and paginate
- **Adoption Workflow** — Apply for pets, track application status, approval/rejection
- **Atomic Approval** — Approving an application uses a DB transaction to simultaneously mark the pet as `ADOPTED` and reject all other pending applications
- **Email Notifications** — Real SMTP email via Nodemailer on application approval/rejection (works with Gmail, Outlook, SendGrid, etc.)
- **Swagger UI** — Interactive API docs at `/api/docs`
- **Security** — Helmet, CORS, rate limiting, body size limits

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express v5 |
| Language | TypeScript |
| ORM | Prisma v5 |
| Database | PostgreSQL |
| Auth | JSON Web Tokens (JWT) |
| Validation | Zod v4 |
| Docs | Swagger UI (OpenAPI 3.0) |
| Email | Nodemailer (SMTP) |

---

## 📂 Project Structure

```
server/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Initial seed data
├── src/
│   ├── config/
│   │   ├── env.ts             # Environment variable loader & validator
│   │   ├── prisma.ts          # Prisma client singleton
│   │   └── swagger.ts         # OpenAPI spec config
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── pet.controller.ts
│   │   └── application.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts      # JWT verification + role authorization
│   │   ├── validate.middleware.ts  # Zod request validation
│   │   └── error.middleware.ts     # Global error handler
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── pet.routes.ts
│   │   └── application.routes.ts
│   ├── schemas/
│   │   └── index.ts           # Zod schemas for all endpoints
│   ├── services/
│   │   └── notification.service.ts  # Real SMTP email via Nodemailer
│   ├── app.ts                 # Express app setup
│   └── index.ts               # Server entry point
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [PostgreSQL](https://www.postgresql.org/) running locally or a hosted instance

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/pet_adoption_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"

# Email (Nodemailer SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"      # Gmail: use an App Password
SMTP_FROM_NAME="Pet Adoption System"
```

### 3. Run Database Migrations

```bash
npx prisma migrate dev --name init
```

### 4. Seed the Database

This creates an Admin user and 5 sample pets:

```bash
npm run seed
```

**Seed credentials:**

| Field | Value |
|---|---|
| Email | `admin@petadoption.com` |
| Password | `Admin@1234` |
| Role | `ADMIN` |

### 5. Start the Development Server

```bash
npm run dev
```

The server starts at **http://localhost:3000**

| URL | Description |
|---|---|
| `http://localhost:3000/api/docs` | Swagger UI (interactive docs) |
| `http://localhost:3000/health` | Health check endpoint |

---

## 📋 API Reference

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Login and receive a JWT token |

### Pets

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/pets` | Public | List pets (search, filter, paginate) |
| `GET` | `/api/pets/:id` | Public | View a single pet's details |
| `POST` | `/api/pets` | Admin | Add a new pet |
| `PUT` | `/api/pets/:id` | Admin | Update a pet's details |
| `DELETE` | `/api/pets/:id` | Admin | Delete a pet |

**Query parameters for `GET /api/pets`:**

| Parameter | Type | Description |
|---|---|---|
| `search` | string | Search by **name** or **breed** |
| `species` | string | Filter by species (e.g., `Dog`, `Cat`) |
| `breed` | string | Filter by exact breed |
| `age` | number | Filter by age |
| `page` | number | Page number (default: `1`) |
| `limit` | number | Items per page (default: `10`, max: `100`) |

### Applications

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/applications` | User | Submit an adoption application |
| `GET` | `/api/applications/my-applications` | User | View your own applications |
| `GET` | `/api/applications` | Admin | View all applications (paginated) |
| `PUT` | `/api/applications/:id` | Admin | Approve or reject an application |

---

## 🔐 Authentication

Protected routes require a `Bearer` token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

Obtain a token via `POST /api/auth/login`.

---

## 📘 Using the API (Quick Example)

```bash
# 1. Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"SecurePass1"}'

# 2. Login to get a token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"SecurePass1"}'

# 3. Browse available pets
curl http://localhost:3000/api/pets?search=buddy

# 4. Apply for a pet (use token from step 2)
curl -X POST http://localhost:3000/api/applications \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"petId":"seed-buddy"}'

# 5. Admin approves the application (use admin token)
curl -X PUT http://localhost:3000/api/applications/<APPLICATION_ID> \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status":"APPROVED"}'
```

---

## 🗄 Database Schema

```
User          ─── has many ──→  Application
Pet           ─── has many ──→  Application
Application   ──→ belongs to User, Pet
```

**Enums:**
- `Role`: `USER` | `ADMIN`
- `PetStatus`: `AVAILABLE` | `PENDING` | `ADOPTED`
- `ApplicationStatus`: `PENDING` | `APPROVED` | `REJECTED`

---

## 🧰 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |
| `npm run seed` | Seed database with admin user + sample pets |
| `npm run lint` | Type-check without emitting files |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:studio` | Open Prisma Studio (visual DB browser) |

---

## 🔍 Interactive API Docs

Visit **http://localhost:3000/api/docs** after starting the server to explore and test all endpoints directly from your browser using Swagger UI.

---

## 📦 Production Build

```bash
npm run build   # compiles to dist/
npm start       # runs dist/index.js
```

Make sure `NODE_ENV=production` and a strong `JWT_SECRET` are set in your production `.env`.

---

## 📧 Email Notifications

The API sends real HTML emails via **Nodemailer** when an admin approves or rejects an adoption application.

### Supported SMTP Providers

| Provider | SMTP Host | Port |
|---|---|---|
| **Gmail** | `smtp.gmail.com` | `587` |
| **Outlook / Office 365** | `smtp.office365.com` | `587` |
| **SendGrid** | `smtp.sendgrid.net` | `587` |
| **Mailgun** | `smtp.mailgun.org` | `587` |
| **Custom SMTP** | your host | `587` or `465` |

### Gmail Setup (recommended for development)

1. Enable **2-Step Verification** on your Google account
2. Go to [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Generate an App Password (select "Mail" + "Other")
4. Use that 16-character password as `SMTP_PASS` — **not** your regular Gmail password

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx     # App Password
SMTP_FROM_NAME="Pet Adoption System"
```

> **Note:** If SMTP credentials are missing, the server still starts and API calls succeed — email errors are caught and logged without crashing the request.
