USE nordicrent_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE booking_lines;
TRUNCATE TABLE bookings;
TRUNCATE TABLE equipment;
TRUNCATE TABLE categories;
TRUNCATE TABLE depots;
TRUNCATE TABLE customers;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO depots (depot_id, name, location) VALUES
(1, 'Abisko Central', 'Abisko Stationsväg 1'),
(2, 'Åre Village', 'Åre Torg 3');

INSERT INTO categories (category_id, name, description) VALUES
(1, 'Tält & Värme', 'Expeditionstält och sovsäckar'),
(2, 'Vattenfriluftsliv', 'Kajaker och flytvästar'),
(3, 'Vinterutrustning', 'Långfärdsskridskor och snöskor');

INSERT INTO equipment (equipment_id, name, serial_number, daily_rate, status, category_id, depot_id) VALUES
(1, 'Hilleberg Keron 4 GT', 'SN-TENT-001', 450.00, 'available', 1, 1),
(2, 'Hilleberg Akto', 'SN-TENT-002', 250.00, 'available', 1, 1),
(3, 'Marmot Never Summer Sovsäck', 'SN-BAG-001', 150.00, 'available', 1, 2),
(4, 'Tahe Marine Kayak K1', 'SN-KAY-001', 350.00, 'available', 2, 2),
(5, 'Peak UK Flytväst L/XL', 'SN-VEST-001', 50.00, 'available', 2, 2),
(6, 'Lundhags T-Skate 50cm', 'SN-SKATE-001', 120.00, 'available', 3, 1),
(7, 'Tubbs Flex VRT Snöskor', 'SN-SNOW-001', 140.00, 'available', 3, 1),
(8, 'Primus OmniFuel Kök', 'SN-STOVE-001', 90.00, 'available', 1, 2);

INSERT INTO customers (customer_id, first_name, last_name, email, phone) VALUES
(1, 'Erik', 'Svensson', 'erik.svensson@example.se', '0701234567'),
(2, 'Anna', 'Lindqvist', 'anna.l@example.se', '0739876543'),
(3, 'Johan', 'Berg', 'johan.berg@example.se', '0765554433');

INSERT INTO bookings (booking_id, customer_id, depot_id, start_date, end_date) VALUES
(1, 1, 1, '2026-06-01', '2026-06-05'),
(2, 2, 2, '2026-06-10', '2026-06-12'),
(3, 3, 1, '2026-07-01', '2026-07-07');

INSERT INTO booking_lines (booking_id, line_number, equipment_id, unit_price) VALUES
(1, 1, 1, 450.00),
(1, 2, 6, 120.00),
(2, 1, 4, 350.00),
(3, 1, 2, 250.00),
(3, 2, 7, 140.00);