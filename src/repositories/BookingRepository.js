const { ApiError } = require('../utils/ApiError');

// DATA ACCESS LAYER FOR BOOKINGS AND TRANSACTIONAL BOOKING LINES
class BookingRepository {
  constructor(pool) {
    this.pool = pool;
  }

  // LIST ALL BOOKINGS WITH ASSOCIATED LINE ITEMS
  async findAll() {
    const [bookings] = await this.pool.execute(
      'SELECT booking_id, customer_id, depot_id, start_date, end_date, status FROM bookings ORDER BY booking_id ASC'
    );
    const [lines] = await this.pool.execute(
      'SELECT booking_id, equipment_id, unit_price FROM booking_lines ORDER BY booking_id ASC, line_number ASC'
    );

    const linesByBooking = new Map();
    for (const line of lines) {
      if (!linesByBooking.has(line.booking_id)) {
        linesByBooking.set(line.booking_id, []);
      }
      linesByBooking.get(line.booking_id).push({ equipment_id: line.equipment_id, quantity: 1 });
    }

    return bookings.map((b) => ({
      booking: b,
      lines: linesByBooking.get(b.booking_id) || []
    }));
  }

  // FIND SINGLE BOOKING WITH LINES BY ID
  async findById(id) {
    const [bookings] = await this.pool.execute(
      'SELECT booking_id, customer_id, depot_id, start_date, end_date, status FROM bookings WHERE booking_id = ?',
      [id]
    );
    if (bookings.length === 0) return null;

    const [lines] = await this.pool.execute(
      'SELECT equipment_id, unit_price FROM booking_lines WHERE booking_id = ? ORDER BY line_number ASC',
      [id]
    );

    return {
      booking: bookings[0],
      lines: lines.map((line) => ({ equipment_id: line.equipment_id, quantity: 1 }))
    };
  }

  // CREATE BOOKING AND BOOKING LINES ATOMICALLY IN ONE TRANSACTION
  async createTransactional({ customerId, startDate, endDate, items }) {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();

      // VERIFY CUSTOMER EXISTS
      const [customers] = await connection.execute(
        'SELECT customer_id FROM customers WHERE customer_id = ?',
        [customerId]
      );
      if (customers.length === 0) {
        throw new ApiError(400, 'INVALID_CUSTOMER', `Customer ${customerId} does not exist`);
      }

      // LOCK AND VALIDATE EACH REQUESTED EQUIPMENT ITEM
      const lockedEquipment = [];
      for (const item of items) {
        const [eqRows] = await connection.execute(
          'SELECT equipment_id, depot_id, daily_rate, status FROM equipment WHERE equipment_id = ? FOR UPDATE',
          [item.equipmentId]
        );
        if (eqRows.length === 0) {
          throw new ApiError(400, 'INVALID_EQUIPMENT', `Equipment ${item.equipmentId} does not exist`);
        }

        const equipment = eqRows[0];

        // CHECK OVERLAPPING ACTIVE BOOKINGS FOR THE REQUESTED DATE RANGE
        const [overlaps] = await connection.execute(
          `SELECT b.booking_id
           FROM bookings b
           JOIN booking_lines bl ON b.booking_id = bl.booking_id
           WHERE bl.equipment_id = ?
             AND b.status IN ('pending', 'confirmed', 'active')
             AND b.start_date <= ?
             AND b.end_date >= ?
           LIMIT 1`,
          [item.equipmentId, endDate, startDate]
        );

        if (overlaps.length > 0 || equipment.status !== 'available') {
          throw new ApiError(409, 'BOOKING_CONFLICT', `Equipment ${item.equipmentId} is unavailable for the selected dates`);
        }

        lockedEquipment.push({
          equipmentId: equipment.equipment_id,
          depotId: equipment.depot_id,
          unitPrice: equipment.daily_rate
        });
      }

      // INSERT PARENT BOOKING HEADER USING FIRST ITEM DEPOT
      const primaryDepotId = lockedEquipment[0].depotId;
      const [bookingResult] = await connection.execute(
        'INSERT INTO bookings (customer_id, depot_id, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)',
        [customerId, primaryDepotId, startDate, endDate, 'confirmed']
      );
      const bookingId = bookingResult.insertId;

      // INSERT BOOKING LINES AND UPDATE EQUIPMENT STATUS
      let lineNumber = 1;
      for (const eq of lockedEquipment) {
        await connection.execute(
          'INSERT INTO booking_lines (booking_id, line_number, equipment_id, unit_price) VALUES (?, ?, ?, ?)',
          [bookingId, lineNumber++, eq.equipmentId, eq.unitPrice]
        );
        await connection.execute(
          'UPDATE equipment SET status = ? WHERE equipment_id = ?',
          ['rented', eq.equipmentId]
        );
      }

      await connection.commit();
      return this.findById(bookingId);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // UPDATE BOOKING STATUS AND RELEASE EQUIPMENT IF CANCELLED OR COMPLETED
  async updateStatus(id, newStatus) {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();

      await connection.execute(
        'UPDATE bookings SET status = ? WHERE booking_id = ?',
        [newStatus, id]
      );

      if (newStatus === 'cancelled' || newStatus === 'completed') {
        await connection.execute(
          `UPDATE equipment e
           JOIN booking_lines bl ON e.equipment_id = bl.equipment_id
           SET e.status = 'available'
           WHERE bl.booking_id = ?`,
          [id]
        );
      }

      await connection.commit();
      return this.findById(id);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}

module.exports = BookingRepository;