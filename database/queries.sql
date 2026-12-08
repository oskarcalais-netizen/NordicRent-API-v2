USE nordicrent_db;

-- 1. NESTED QUERY 1: FIND CUSTOMERS HAVING BOOKED EQUIPMENT IN CATEGORY 'Tält & Värme'
SELECT
    customer_id,
    first_name,
    last_name,
    email
FROM customers
WHERE
    customer_id IN (
        SELECT b.customer_id
        FROM bookings b
            JOIN booking_lines bl ON b.booking_id = bl.booking_id
        WHERE
            bl.equipment_id IN (
                SELECT equipment_id
                FROM equipment
                WHERE
                    category_id = (
                        SELECT category_id
                        FROM categories
                        WHERE
                            name = 'Tält & Värme'
                    )
            )
    );

-- 2. NESTED QUERY 2: FIND EQUIPMENT WITH DAILY RENT HIGHER THAN AVERAGE IN DEPOT
SELECT e1.name, e1.daily_rate, e1.depot_id
FROM equipment e1
WHERE
    e1.daily_rate > (
        SELECT AVG(e2.daily_rate)
        FROM equipment e2
        WHERE
            e2.depot_id = e1.depot_id
    );

-- 3. JOIN WITH AT LEAST 3 TABLES: SHOW ALL EQUIPMENT ARTICLES WITH CATEGORY AND CURRENT DEPOT
SELECT
    e.equipment_id,
    e.name AS equipment_name,
    c.name AS category_name,
    d.name AS depot_name,
    e.daily_rate,
    e.status
FROM
    equipment e
    JOIN categories c ON e.category_id = c.category_id
    JOIN depots d ON e.depot_id = d.depot_id;

-- 4. COMPILE WITH GROUP BY: TOTAL NUMBER OF EQUIPMENT ARTICLES AND AVERAGE PRICE PER CATEGORY
SELECT
    c.name AS category_name,
    COUNT(e.equipment_id) AS total_items,
    ROUND(AVG(e.daily_rate), 2) AS avg_daily_rate
FROM categories c
    LEFT JOIN equipment e ON c.category_id = e.category_id
GROUP BY
    c.category_id,
    c.name;