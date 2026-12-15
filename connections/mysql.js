const express = require('express');
const router = express.Router();
const dbManager = require('../db'); // <-- ARTIFACT FROM V1

// -------------------------------------------------------------
// MYSQL ROUTES (EQUIPMENT AND TRANSACTION HANDLING)
// -------------------------------------------------------------

// 1. GET /api/equipment (SELECT + JOIN OVER 3 TABLES)
router.get('/equipment', async (req, res) => {
  try {
    const pool = dbManager.getPool();
    const [rows] = await pool.query(`
      SELECT e.equipment_id, e.name, e.serial_number, e.daily_rate, e.status,
             c.name AS category_name, d.name AS depot_name
      FROM equipment e
      JOIN categories c ON e.category_id = c.category_id
      JOIN depots d ON e.depot_id = d.depot_id
    `);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. POST /api/equipment (PARAMETERIZED INSERT)
router.post('/equipment', async (req, res) => {
  const { name, serial_number, daily_rate, category_id, depot_id } = req.body;
  try {
    const pool = dbManager.getPool();
    const [result] = await pool.execute(
      `INSERT INTO equipment (name, serial_number, daily_rate, category_id, depot_id)
       VALUES (?, ?, ?, ?, ?)`,
      [name, serial_number, daily_rate, category_id, depot_id]
    );
    res.status(201).json({ success: true, equipment_id: result.insertId });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// 3. PUT /api/equipment/:id (PARAMETERIZED UPDATE)
router.put('/equipment/:id', async (req, res) => {
  const { id } = req.params;
  const { daily_rate, status } = req.body;
  try {
    const pool = dbManager.getPool();
    const [result] = await pool.execute(
      `UPDATE equipment SET daily_rate = ?, status = ? WHERE equipment_id = ?`,
      [daily_rate, status, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Objekt hittades inte' });
    }
    res.json({ success: true, message: 'Utrustning uppdaterad' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// 4. DELETE /api/equipment/:id (PARAMETERIZED DELETE)
router.delete('/equipment/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const pool = dbManager.getPool();
    const [result] = await pool.execute(`DELETE FROM equipment WHERE equipment_id = ?`, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Objekt hittades inte' });
    }
    res.json({ success: true, message: 'Utrustning raderad' });
  } catch (error) {
    // CATCHES FOREIGN KEY CONSTRAINT ERROR IF EQUIPMENT IS ALREADY IN BOOKING
    res.status(409).json({
      success: false,
      error: 'Kan inte radera utrustning som är kopplad till bokningar.',
      code: error.code
    });
  }
});

// 5. POST /api/bookings (ATOMIC TRANSACTION: MAIN BOOKING + BOOKING LINES)
router.post('/bookings', async (req, res) => {
  const { customer_id, depot_id, start_date, end_date, items } = req.body;
  const pool = dbManager.getPool();
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // STEP A: CREATE MAIN BOOKING
    const [bookingResult] = await connection.execute(
      `INSERT INTO bookings (customer_id, depot_id, start_date, end_date) VALUES (?, ?, ?, ?)`,
      [customer_id, depot_id, start_date, end_date]
    );
    const bookingId = bookingResult.insertId;

    // STEP B: CREATE BOOKING LINES
    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      // GET CURRENT PRICE AND STATUS WITH ROW LOCK
      const [eqRows] = await connection.execute(
        `SELECT daily_rate, status FROM equipment WHERE equipment_id = ? FOR UPDATE`,
        [item.equipment_id]
      );

      if (eqRows.length === 0) {
        throw new Error(`Utrustning med ID ${item.equipment_id} existerar inte.`);
      }

      // PREVENT DOUBLE BOOKING OF ALREADY RENTED EQUIPMENT
      if (eqRows[0].status !== 'available') {
        throw new Error(`Utrustning med ID ${item.equipment_id} är redan uthyrd eller på service.`);
      }

      // INSERT BOOKING LINE
      await connection.execute(
        `INSERT INTO booking_lines (booking_id, line_number, equipment_id, unit_price) VALUES (?, ?, ?, ?)`,
        [bookingId, i + 1, item.equipment_id, eqRows[0].daily_rate]
      );

      // UPDATE EQUIPMENT STATUS TO RENTED WITHIN THE SAME TRANSACTION
      await connection.execute(
        `UPDATE equipment SET status = 'rented' WHERE equipment_id = ?`,
        [item.equipment_id]
      );
    }

    await connection.commit();
    res.status(201).json({ success: true, booking_id: bookingId, message: 'Bokning genomförd!' });

  } catch (error) {
    await connection.rollback(); // RESETS ALL STEPS ON FAILURE
    res.status(400).json({
      success: false,
      message: 'Transaktion avbruten och rullades tillbaka (Rollback).',
      error: error.message
    });
  } finally {
    connection.release();
  }
});

module.exports = router;