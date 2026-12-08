## Entity-Relationship (ER) Model & Normalization

### Overview of Entities and Relationships

The relational flow chart consists of six normalized tables (`customers`, `depots`, `categories`, `equipment`, `bookings`, and `booking_lines`) designed to maintain strict referential integrity:

- **Customers & Bookings (`1:N`):** A single customer can place many bookings over time, while each booking belongs to exactly one customer (`bookings.customer_id` → `customers.customer_id`).
- **Depots & Equipment (`1:N`):** Each depot stores multiple equipment items, and every piece of equipment is assigned to one home depot (`equipment.depot_id` → `depots.depot_id`).
- **Depots & Bookings (`1:N`):** A depot handles many bookings, while each booking is tied to a specific pickup/return depot (`bookings.depot_id` → `depots.depot_id`).
- **Categories & Equipment (`1:N`):** Each category groups multiple items, and every equipment item belongs to a single category (`equipment.category_id` → `categories.category_id`).
- **Bookings & Booking Lines (`1:N`) and Equipment (`N:1`):** A booking can contain one or more line items (`booking_lines`), acting as an associative/weak entity that resolves the many-to-many (`M:N`) relationship between `bookings` and `equipment`. Each booking line points to one parent booking (`booking_id`) and one specific equipment item (`equipment_id`), storing a historical snapshot of the daily rate (`unit_price`) at the time of booking.

### Third Normal Form (3NF) Justification

Each table in the schema models exactly one distinct entity, preventing data redundancy and eliminating insertion, update, and deletion anomalies:

- **First Normal Form (1NF):** Every table has a defined primary key, and all columns store atomic, single-valued data (no repeating groups or comma-separated lists).
- **Second Normal Form (2NF):** All non-key attributes are fully functionally dependent on the entire primary key. In `booking_lines`, which uses a composite primary key `(booking_id, line_number)`, attributes such as `equipment_id` and `unit_price` depend on the combination of both keys rather than just a part of the key.
- **Third Normal Form (3NF):** All transitive dependencies are eliminated, meaning non-key attributes depend _only_ on the primary key. For example, a depot's address (`location`) is stored in the `depots` table—dependent solely on `depot_id`—rather than inside the `equipment` table. If a depot relocates, its address only needs to be updated in a single row in `depots`, completely preventing update anomalies. Similarly, category descriptions are isolated in `categories` rather than repeated across every equipment record.
