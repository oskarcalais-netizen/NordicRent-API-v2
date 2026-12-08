# Documented Database Tests (`DATABASE_TESTS.md`)

Below are the three executed database tests verifying `JOIN` operations, foreign key constraint enforcement, and atomic transaction rollbacks in MySQL.

---

## TEST-01: Read & Multi-Table `JOIN`

- **Description:** Fetch all equipment items joined with their corresponding category name and depot name.
- **Input / Request:**
  ```http
  GET /api/equipment
  ```
- **Expected Result:** `HTTP 200 OK` returning a JSON array where `category_name` and `depot_name` are joined from `categories` and `depots` instead of raw foreign key IDs.
- **Actual Result:** `HTTP 200 OK` (`{"success":true,"data":[...]}`). All 8 seeded equipment records were returned with accurate `category_name` (e.g., `"Tält & Värme"`) and `depot_name` (e.g., `"Abisko Central"`) values.
- **Status:** `PASS`

---

## TEST-02: Constraint Error (Foreign Key Integrity)

- **Description:** Attempt to delete an equipment record that is currently referenced in historical booking lines.
- **Input / Request:**
  ```http
  DELETE /api/equipment/1
  ```
- **Expected Result:** `HTTP 409 Conflict`. Deletion is blocked by the `ON DELETE RESTRICT` foreign key constraint on `booking_lines`, preserving booking history.
- **Actual Result:** `HTTP 409 Conflict`. MySQL rejected the deletion and returned error code `ER_ROW_IS_REFERENCED_2`. No row was deleted from `equipment`.
- **Status:** `PASS`

---

## TEST-03: Transaction `ROLLBACK` Without Partial Records

- **Description:** Attempt to create a booking where a line item fails validation (e.g., non-existent `equipment_id` or already rented item), triggering a rollback of the entire transaction.
- **Input / Request:**

  ```http
  POST /api/bookings
  Content-Type: application/json

  {
    "customer_id": 1,
    "depot_id": 1,
    "start_date": "2026-08-10",
    "end_date": "2026-08-12",
    "items": [
      { "equipment_id": 1 },
      { "equipment_id": 9999 }
    ]
  }
  ```

- **Expected Result:** `HTTP 400 Bad Request`. `connection.rollback()` undoes the parent `INSERT` into `bookings` so that no orphaned booking header or partial `booking_lines` remain in MySQL.
- **Actual Result:** `HTTP 400 Bad Request`. The error was caught in the `catch` block and `ROLLBACK` executed. Verified via manual `SELECT * FROM bookings;` and `SELECT * FROM booking_lines;` in MySQL that no partial rows were persisted.
- **Status:** `PASS`
