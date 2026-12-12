**Live app**: http://localhost:8080/

# H-Work

Workforce and operations platform for hotels and resorts (HotelWork KG). One system for staff scheduling, time and leave tracking, housekeeping tasks and guest reviews. Built as a multi-tenant SaaS: each hotel signs up, configures its own property and works in an isolated data space.

## Features

- **Employees**: directory with name, department, position, role and work email
- **Scheduling**: weekly/monthly shift grid, templates, drafts and publishing, open shifts, shift swaps, availability
- **Time & leave**: clock in/out, timesheets with approval, leave requests and balances
- **Operations**: tasks, room cleaning statuses, maintenance requests
- **Guest reviews**: review after check-out, shown on the room card to staff and administration
- **Messaging**: direct messages, department announcements, notifications

## Roles

Superadministrator, General owner, Administrator (reception), Housekeeping manager, Shift manager, Employee.

## Tech stack

| Part | Technology |
|---|---|
| Web | React / Next.js, TypeScript |
| Mobile | Flutter |
| Backend | Java 21, Spring Boot |
| Database | PostgreSQL |
| Tools | Docker, Git, JUnit 5, Postman |

## Project structure

```
backend/   Spring Boot API
web/       Next.js web platform
mobile/    Flutter app
docs/      specification, ER diagram, OpenAPI
```

## Getting started

```bash
git clone <repo-url>
cd <repo-folder>
docker compose up
```

## Status

In development (bachelor thesis project, Ala-Too International University).

## Author

Eldos Kubatov, COMSE-23
