# H-Work (HotelWork KG)

A web platform for hotel operations: shift scheduling, staff, time clock, room housekeeping, tasks, maintenance,
guest check-in/out, reviews, messages and reports. Available in Russian, Kyrgyz and English.

**Website (after start): http://localhost:8080**

=======
## Author

| | |
|---|---|
| **Student** | Eldos Kubatov |
| **Group** | COMSE-23 |
| **Department** | Computer Science, Ala-Too International University |
| **Advisor** | Erustan Erkebulanov |
| **Project** | Bachelor thesis — H-Work / HotelWork KG |

## Technologies

| Layer | Technology |
|---|---|
| Web client | React + TypeScript, Tailwind CSS, shadcn/ui |
| Server | Java 21, Spring Boot (Web, Security, Data JPA), JWT |
| Database | PostgreSQL 16 |
| File storage | S3-compatible (SeaweedFS in Docker) |
| Notifications | In-app + Firebase Cloud Messaging (optional) |
| Tests | JUnit 5, Spring Boot Test, MockMvc |
| Deploy | Docker Compose, nginx |

## Quick start

```bash
cp .env.example .env        # set DB_PASSWORD, JWT_SECRET, S3_SECRET_KEY
docker compose up -d --build
```

Then open **http://localhost:8080**.

Demo hotel (when `SEED_DEMO=true`): `owner@demo.kg` / `Demo12345!`
(other demo roles: `admin@`, `shift@`, `housekeeping@`, `maid1@`, `tech@` — same password).

Useful commands: `docker compose logs -f backend` · `docker compose down` · `docker compose down -v` (also deletes data).

## Main features

* Hotel registration wizard: floors and rooms per floor are created automatically (owners only).
* The owner creates employee accounts and hands over e-mail and password (WhatsApp, Gmail or e-mail); staff cannot self-register.
* Schedule: weekly grid, plan or copy a week, open shifts, shift swaps, 24-hour time.
* Rooms and housekeeping board, tasks with private photos, maintenance requests, check-in/check-out.
* Guest reviews by QR code, messages and announcements, reports with charts.
* Roles with server-side permissions: Owner, Admin, Shift manager, Housekeeping manager, Employee.
* Google sign-in, Gmail/SMTP e-mails, WhatsApp, Google Calendar and Maps links (optional, see `.env.example`).


## Production notes

Set `SEED_DEMO=false`, use strong secrets and put HTTPS (Caddy / nginx) in front of the site.
Database backup: `docker compose exec -T db pg_dump -U hotelwork hotelwork > backup.sql`.

## Development
=======

## Production notes

Set `SEED_DEMO=false`, use strong secrets and put HTTPS (Caddy / nginx) in front of the site.
Database backup:
```bash
cd backend && mvn spring-boot:run        # API on :8080 (needs JDK 21, PostgreSQL)
cd frontend && npm install && npm run dev   # http://localhost:5173
```
=======
docker compose exec db pg_dump -U hotelwork -d hotelwork -f /tmp/backup.sql
docker compose cp db:/tmp/backup.sql ./backup.sql
```

## Development

```bash
cd backend && mvn spring-boot:run        # API on :8080 (needs JDK 21, PostgreSQL)
cd frontend && npm install && npm run dev   # http://localhost:5173
```
