# Starting Point & Changes – NordicRent API v2

This document outlines the baseline reused from the MySQL course database project (v1) as well as the new architecture and functionality implemented in **NordicRent API v2**.

---

## 1. Baseline from the MySQL Course (API v1)

### Databases (Reused Without Schema Changes)

- **MySQL (`nordicrent_db`):** Relational database normalized to 3NF with six tables (`customers`, `depots`, `categories`, `equipment`, `bookings`, `booking_lines`), foreign keys (`ON DELETE RESTRICT` / `CASCADE`), `CHECK` constraints, and a restricted application user (`nordic_app`).
- **MongoDB (`nordicrent_reports`):** Document database connected via Mongoose (`models/Report.js`) for equipment condition reports (`reports`) using an application-level reference (`equipmentId`) to MySQL and flexible `checklist` arrays.

### Original Code Structure and Routes

- **File Structure:** A flat/modular baseline consisting of `server.js`, `db.js` (the `DatabaseManager` class managing the MySQL connection pool and Mongoose connection), and route modules in `connections/mysql.js` and `connections/mongodb.js`.
- **Existing 7 Routes:**
  1. `GET /api/equipment` (returned a wrapper object `{ success: true, data: [...] }` with raw SQL column names such as `daily_rate` and `category_name`).
  2. `POST /api/equipment`
  3. `PUT /api/equipment/:id`
  4. `DELETE /api/equipment/:id`
  5. `POST /api/bookings` (atomic MySQL transaction using `SELECT ... FOR UPDATE`, `COMMIT`, and `ROLLBACK`).
  6. `POST /api/reports`
  7. `GET /api/reports/equipment/:id`

---

## 2. What Was Implemented and Changed in API v2

### Architecture and Object-Oriented Programming (OOP)

- Refactored the codebase into a clean layered architecture inside `src/`:
  - **Routes (`src/routes/`):** Handle HTTP requests, parameters, status codes, and `Location` headers only.
  - **Services (`src/services/`):** Enforce business rules, allowed status transitions, and conflict checks (`EquipmentService`, `BookingService`, `ReportService`) using dependency injection via `constructor(repository)`.
  - **Repositories (`src/repositories/`):** Encapsulate all parameterized SQL queries (`mysql2/promise` with `?` placeholders), transactions, and MongoDB operations (`EquipmentRepository`, `LookupRepository`, `BookingRepository`, `ReportRepository`).

### Expanded API Contract (From 7 to 15 Routes)

The following **8 new endpoints** were implemented alongside the 7 existing ones:

- `GET /api/health` – API service health check.
- `GET /api/equipment/:id` – Retrieve a single equipment item by ID.
- `PATCH /api/equipment/:id` – Partially update specific equipment fields.
- `GET /api/categories` – List available equipment categories.
- `GET /api/depots` – List available depots.
- `GET /api/bookings` – List all bookings including status.
- `GET /api/bookings/:id` – Retrieve a single booking along with its line items (`items`).
- `PATCH /api/bookings/:id/status` – Perform controlled booking status updates (e.g., cancelling a booking to `cancelled`).

### Data Contract, Field Mapping, and Filtering

- **Adapter / Mapper (`src/utils/mappers.js`):** Translates database column names (`daily_rate`, `category_name`, `depot_name`) into the public API contract (`dailyRate`, `category`, `depot`) and normalizes internal status values (`rented`, `maintenance`) to `unavailable` so the provided frontend works without altering the MySQL schema.
- **Array Response & Filtering:** `GET /api/equipment` now returns a plain JSON array and supports query filtering (`status`, `category`, `depot`) as well as whitelisted sorting via `sort` (`name`, `dailyRate`, `-dailyRate`).

### Validation, Error Handling, and Documentation

- **Validation & Helpers (`src/validators/`, `src/utils/`):** Strict validation of positive integer IDs (`parseId`), enforcement of `Content-Type: application/json` (`415`), a 16 KB JSON payload limit (`413`), rejection of unknown fields, and real conflict detection (`409 Conflict` for duplicate items, overlapping bookings, or deleting referenced equipment).
- **Centralized Error Handling (`src/middleware/errorHandler.js`):** Returns consistent JSON error responses formatted as `{"error": {"code": "...", "message": "..."}}` without exposing internal SQL details or stack traces.
- **Frontend & OpenAPI:** The supplied static frontend is served from `public/` via `express.static()` on the same origin, and all 15 routes are documented in `docs/openapi.yaml` with interactive **Swagger UI served at `/api-docs`**.
