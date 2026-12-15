# Manual Verification Log — NordicRent API v2

- **Environment:** Local (`http://localhost:3000`)
- **Databases:** MySQL 8 (Relational) & MongoDB (Reports)
- **Tools Used:** Postman Desktop (`NordicRent Local`), Swagger UI (`/api-docs`), Browser DevTools

---

## 1. API Endpoint Verification (Postman)

### Health & Lookups

- **`GET /api/health`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (248 ms)
  - **Details:** Confirmed API, MySQL pool, and MongoDB connection status.
- **`GET /api/categories`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (623 ms)
  - **Details:** Returned distinct equipment categories sorted alphabetically.
- **`GET /api/depots`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (14 ms)
  - **Details:** Returned available depot locations.

### Equipment

- **`GET /api/equipment`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (67 ms)
  - **Details:** Returned normalized JSON array (`dailyRate`, `available`/`unavailable`).
- **`GET /api/equipment?status=available&sort=-dailyRate`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (53 ms)
  - **Details:** Filtered by availability and sorted descending by `dailyRate`.
- **`POST /api/equipment`**
  - **Status:** Expected `201 Created` | Actual `201 Created` (187 ms)
  - **Details:** Created new item; verified `Location: /api/equipment/<id>` header.
- **`GET /api/equipment/{{newEquipmentId}}`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (8 ms)
  - **Details:** Retrieved newly created equipment item by ID.
- **`PUT /api/equipment/{{newEquipmentId}}`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (29 ms)
  - **Details:** Full replacement succeeded when all required fields were provided.
- **`PATCH /api/equipment/{{newEquipmentId}}`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (9 ms)
  - **Details:** Partial update of `dailyRate` preserved existing fields.
- **`DELETE /api/equipment/{{newEquipmentId}}`**
  - **Status:** Expected `204 No Content` | Actual `204 No Content` (11 ms)
  - **Details:** Deleted unused equipment item; empty response body verified.

### Bookings

- **`GET /api/bookings`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (100 ms)
  - **Details:** Returned list of bookings with mapped camelCase fields.
- **`POST /api/bookings`**
  - **Status:** Expected `201 Created` | Actual `201 Created` (78 ms)
  - **Details:** Atomic transaction created booking and booking lines.
- **`GET /api/bookings/{{newBookingId}}`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (5 ms)
  - **Details:** Retrieved booking details including line items.
- **`PATCH /api/bookings/{{newBookingId}}/status`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (25 ms)
  - **Details:** Updated booking status to `cancelled`.

### Reports (MongoDB)

- **`POST /api/reports`**
  - **Status:** Expected `201 Created` | Actual `201 Created` (248 ms)
  - **Details:** Saved condition report document in MongoDB.
- **`GET /api/reports/equipment/1`**
  - **Status:** Expected `200 OK` | Actual `200 OK` (66 ms)
  - **Details:** Retrieved inspection reports linked to equipment ID `1`.

---

## 2. Negative & Conflict Handling Verification

- **Invalid Equipment ID — `GET /api/equipment/abc`**
  - **Status:** Expected `400 Bad Request` | Actual `400 Bad Request` (3 ms)
  - **Error Code:** `INVALID_ID`
- **Non-existent Equipment — `GET /api/equipment/999999`**
  - **Status:** Expected `404 Not Found` | Actual `404 Not Found` (11 ms)
  - **Error Code:** `NOT_FOUND`
- **Duplicate Equipment Conflict — `POST /api/equipment` (existing name/depot)**
  - **Status:** Expected `409 Conflict` | Actual `409 Conflict` (7 ms)
  - **Error Code:** `DUPLICATE_EQUIPMENT`
- **Booking date overlap — `POST /api/bookings` (overlapping dates)**
  - **Status:** Expected `409 Conflict` | Actual `409 Conflict` (12 ms)
  - **Error Code:** `BOOKING_CONFLICT`
- **Delete referenced item — `DELETE /api/equipment/1` (has bookings)**
  - **Status:** Expected `409 Conflict` | Actual `409 Conflict` (3 ms)
  - **Error Code:** `EQUIPMENT_REFERENCED`
- **Unsupported Media Type — `POST /api/equipment` (`text/plain`)**
  - **Status:** Expected `415 Unsupported Media Type` | Actual `415 Unsupported Media Type` (5 ms)
  - **Error Code:** `UNSUPPORTED_MEDIA_TYPE`

---

## 3. Swagger UI & Frontend Integration Checks

- **Swagger UI (`http://localhost:3000/api-docs`):**
  - Loaded `docs/openapi.yaml` without validation errors; verified interactive **Try it out** execution on `GET /api/health` and `GET /api/equipment`.
- **Frontend Fleet Console (`http://localhost:3000/`):**
  - Verified custom SVG branding (`public/assets/NR_LOGO.svg`) and CSS layout rendering.
  - Inspected **Browser DevTools → Network** during `GET`, `POST`, `PUT`, and `DELETE` actions; confirmed same-origin `fetch()` calls match the API contract and update the DOM immediately.
