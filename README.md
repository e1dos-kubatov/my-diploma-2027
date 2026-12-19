# H-Work (HotelWork KG)

Hotel operations platform: shift scheduling, staff directory, time clock, leave, room housekeeping, tasks with
private photos, maintenance, check-in/checkout, guest reviews, messages and reports.

| Layer | Technology |
|---|---|
| Web client | React 19 + TypeScript (Vite), Tailwind CSS v4, shadcn/ui, TanStack Query, React Router |
| Server | Java 21, Spring Boot 3.3 (Web, Security, Data JPA), JWT authentication |
| Database | PostgreSQL 16 |
| File storage | S3-compatible (MinIO in docker-compose; AWS S3 / R2 work too) |
| Notifications | In-app notifications + Firebase Cloud Messaging (optional) |
| Tests | JUnit 5, Spring Boot Test, MockMvc |
| Deploy | Docker Compose (nginx serves the web client and proxies `/api` to the backend) |

## What's new in v2

* **Public landing page** (`/`) and **help with examples** (`/guide`) in Russian, Kyrgyz and English.
* **Registration wizard for hotel owners**: hotel details, number of floors and rooms on every floor (rooms are
  created automatically: 101, 102 … 201, 202 …), then the owner account. Employees can never register themselves.
* **Owner hands out access**: create an account with e-mail + generated password, then send it by WhatsApp, Gmail or
  an e-mail sent by the system. The employee must choose a personal password at first sign-in. Owners can reset passwords.
* **24-hour time everywhere** (00:00–23:59), custom time picker instead of the browser's AM/PM input.
* **Three languages everywhere** (RU / KY / EN), including notifications, e-mails and server error messages
  (the language of the recipient is stored in the account).
* **Schedule**: weekly grid, plan a whole week, copy week, open shifts (claim), shift swaps with manager approval,
  overlap and approved-leave checks, overnight shifts, hours per person, department filter.
* **Google / Gmail / WhatsApp**: Sign in with Google (only for e-mails added by the owner), Gmail and WhatsApp buttons,
  "Add to Google Calendar" per shift, `.ics` export, Google Maps link, SMTP e-mail sending (Gmail app password).
* Review QR code (downloadable), ratings per room, messages with read receipts, onboarding checklist.

## Run (Docker)

```bash
cp .env.example .env        # then edit passwords and JWT_SECRET
docker compose up -d --build
```

Open http://localhost:8080 (or the `HTTP_PORT` you set).

Demo hotel (when `SEED_DEMO=true`), password for all accounts: `Demo12345!`

| Email | Role |
|---|---|
| owner@demo.kg | Owner |
| admin@demo.kg | Front desk admin |
| shift@demo.kg | Shift manager |
| housekeeping@demo.kg | Housekeeping manager |
| maid1@demo.kg, maid2@demo.kg, tech@demo.kg | Employees |

For production set `SEED_DEMO=false`, use strong secrets and put a TLS reverse proxy (Caddy, Traefik, nginx) in front.

## Develop locally

```bash
# 1) database + storage
docker compose up -d db minio     # add "ports: ['5432:5432']" / "['9000:9000']" to these services for local access
# 2) backend  (needs JDK 21 and Maven)
cd backend && mvn spring-boot:run
# 3) web client
cd frontend && npm install && npm run dev      # http://localhost:5173, /api is proxied to :8080
```

Tests: `cd backend && mvn test` (uses in-memory H2), `cd frontend && npm run build` (type-check + build).

## Optional integrations (set in `.env`, then `docker compose up -d`)

| Feature | Variables | How |
|---|---|---|
| Send e-mails (credentials, messages) | `MAIL_ENABLED=true`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | Gmail: enable 2-step verification, create an *App password* at myaccount.google.com/apppasswords and use it as `MAIL_PASSWORD`. `MAIL_HOST` defaults to smtp.gmail.com:587 |
| Sign in with Google | `GOOGLE_CLIENT_ID` | Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web). Add your site address (e.g. https://hotel.example.kg) to *Authorized JavaScript origins* |
| Links in e-mails | `APP_BASE_URL` | Public address of the website |
| Push notifications | `FCM_CREDENTIALS_PATH` | Firebase service-account JSON mounted into the backend container |

WhatsApp, Gmail compose, Google Calendar and Google Maps buttons need no configuration.

## Roles and permissions

Rules live in `backend/.../service/Access.java` and are enforced on the server for every endpoint. The web client
only hides what the server would reject (it reads the permission map from `GET /api/auth/me`).

| Capability | Owner | Admin | Shift mgr | Housekeeping mgr | Employee |
|---|:-:|:-:|:-:|:-:|:-:|
| Hotel settings, audit log | ✓ | | | | |
| Manage employees | ✓ | | ✓ (staff only) | | |
| Edit schedule, approve leave & timesheets | ✓ | | ✓ | ✓ | |
| Manage rooms, check-in/out | ✓ | ✓ | | | |
| Inspect rooms | ✓ | ✓ | | ✓ | |
| Assign tasks, view reports & reviews | ✓ | ✓ | ✓ | ✓ | |
| Own tasks, clock in/out, leave requests, maintenance reports, messages | ✓ | ✓ | ✓ | ✓ | ✓ |

## Mobile app (Flutter)

The REST API is ready for a Flutter client: authenticate with `POST /api/auth/login`, send the JWT as
`Authorization: Bearer …`, and register the Firebase token with `POST /api/devices {token, platform}` so that
the backend can push shift, task and message notifications (set `FCM_CREDENTIALS_PATH`).

## Main API endpoints

`/api/auth/{register,login,google,me,config,change-password,locale}` · `/api/shift-swaps` · · `/api/employees` · `/api/shifts` (+`/publish`) · `/api/time/*` · `/api/leave` ·
`/api/rooms` · `/api/tasks` (+`/{id}/photo`) · `/api/maintenance` · `/api/stays` · `/api/messages` ·
`/api/notifications` · `/api/reviews` · `/api/reports/summary` · `/api/dashboard` · `/api/audit` · `/api/hotel` ·
public guest review: `/api/public/review/{token}` and the page `/review/{token}`.

## Notes

* The schema is created by Hibernate (`ddl-auto: update`). For a long-lived production system, switch to Flyway migrations.
* Task photos are stored privately in the bucket and streamed through the API only to signed-in members of the same hotel.
* Every record is scoped by `hotelId`; the API refuses access to other hotels' data.
