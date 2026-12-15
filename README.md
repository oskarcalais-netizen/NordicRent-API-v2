# NordicRent Backend API

A hybrid database solution (**MySQL** + **MongoDB**) built with Node.js and Express for the fictional rental company **NordicRent**, which manages outdoor equipment rentals across local depots.

## Prerequisites

- **Node.js** (v18+)
- **MySQL** (v9.7)
- **MongoDB** (v6.0+)

---

### Tested Environment

- **Operating System:** Windows 10 Home (64-bit)
- **Runtime:** Node.js (v20+ / v24) & npm
- **Databases:** Local MySQL 8.x & MongoDB Community Server (bound to `127.0.0.1`)

---

### 1. Install Dependencies

Clone or extract the project folder, open a terminal in the project root, and install the required packages:

```bash
npm install
```

2. **Configure environment variables:**
   Copy `.env.example` into a new file named `.env` in the project root and enter the password for the application user (never use the `root` account in the application):

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=nordic_app
   DB_PASSWORD=your_database_password_here
   DB_NAME=nordicrent_db
   MONGO_URI=mongodb://localhost:27017/nordicrent_reports
   ```

3. **Initialize and reset the MySQL database:**
   Run `setup.sql` to create the database, tables, and the `nordic_app` application user. Run `seed.sql` to populate the database with initial test data. Because `seed.sql` uses `TRUNCATE`, the script can be re-executed at any time to reset the database to its default state:

   ```bash
   mysql -u root -p < database/setup.sql
   mysql -u root -p < database/seed.sql
   ```

4. **Start and stop the web server:**
   - Ensure both MySQL and MongoDB are running locally.
   - **Start the server:**
     ```bash
     node server.js
     ```
   - **Stop the server:** Press `Ctrl + C` in the terminal.

---

## Data Model, Normalization & Architectural Choices

### Relationships (ER Model)

- **Customers & Bookings (1:N):** A customer can make many bookings, while each booking belongs to exactly one customer.
- **Depots & Bookings / Equipment (1:N):** A depot manages many bookings and stores many equipment items.
- **Categories & Equipment (1:N):** Each equipment item belongs to a single category.
- **Bookings & Booking Lines (1:N):** A booking consists of one or more booking lines (`booking_lines`), where each line references a specific equipment item (N:1).

### 3NF Justification

- **1NF:** All columns contain atomic values with no comma-separated lists.
- **2NF:** All non-key attributes are fully functionally dependent on the entire primary key. In `booking_lines`, `unit_price` and `equipment_id` depend on the composite primary key `(booking_id, line_number)`.
- **3NF:** No transitive dependencies exist. For example, a depot's address (`location`) depends on `depot_id` in the `depots` table, rather than on `equipment_id` in the `equipment` table.

### Choice of MongoDB for Condition Reports

Inspection protocols (`reports`) vary significantly in structure depending on the type of equipment—for instance, a tent is inspected for pegs and fabric tears, whereas a kayak is inspected for rudder function and hull damage. MongoDB's schemaless document model with flexible arrays (`checklist`) accommodates this varying structure without requiring schema migrations in SQL. The `equipmentId` field acts as an application-level reference to the primary key in MySQL.

### Transaction Management (ACID)

The `POST /api/bookings` endpoint uses an atomic MySQL transaction (`beginTransaction`, `commit`, `rollback`). The main booking record is created in `bookings`, the equipment rows are locked using `SELECT ... FOR UPDATE` to prevent double-booking already rented items, the line items are inserted into `booking_lines`, and the equipment status is locked with `SELECT ... FOR UPDATE`. If any step fails, `rollback()` is executed so that no partial bookings are persisted in the database.

### Swagger UI

http://localhost:3000/api-docs/#/
