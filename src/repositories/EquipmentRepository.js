const { ApiError } = require('../utils/ApiError');

// WHITELISTED SQL ORDER BY MAPPING TO PREVENT SQL INJECTION
const SORT_WHITELIST = {
  id: 'e.equipment_id ASC',
  name: 'e.name ASC',
  '-name': 'e.name DESC',
  dailyRate: 'e.daily_rate ASC',
  '-dailyRate': 'e.daily_rate DESC'
};

// DATA ACCESS LAYER FOR EQUIPMENT TABLE
class EquipmentRepository {
  constructor(pool) {
    this.pool = pool;
  }

  // RESOLVE CATEGORY ID BY NAME OR CREATE IF MISSING
  async resolveCategoryId(connection, categoryName) {
    const [existing] = await connection.execute(
      'SELECT category_id FROM categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
      [categoryName]
    );
    if (existing.length > 0) return existing[0].category_id;

    const [inserted] = await connection.execute(
      'INSERT INTO categories (name) VALUES (?)',
      [categoryName]
    );
    return inserted.insertId;
  }

  // RESOLVE DEPOT ID BY NAME OR CREATE IF MISSING
  async resolveDepotId(connection, depotName) {
    const [existing] = await connection.execute(
      'SELECT depot_id FROM depots WHERE LOWER(name) = LOWER(?) LIMIT 1',
      [depotName]
    );
    if (existing.length > 0) return existing[0].depot_id;

    const [inserted] = await connection.execute(
      'INSERT INTO depots (name, location) VALUES (?, ?)',
      [depotName, depotName]
    );
    return inserted.insertId;
  }

  // LIST EQUIPMENT WITH OPTIONAL FILTERS AND WHITELISTED SORTING
  async findAll({ status, category, depot, sort } = {}) {
    const conditions = [];
    const params = [];

    if (status) {
      if (status === 'available') {
        conditions.push('e.status = ?');
        params.push('available');
      } else if (status === 'unavailable') {
        conditions.push('e.status <> ?');
        params.push('available');
      } else {
        throw new ApiError(400, 'INVALID_FILTER', 'status filter must be available or unavailable');
      }
    }

    if (category) {
      conditions.push('LOWER(c.name) = LOWER(?)');
      params.push(String(category).trim());
    }

    if (depot) {
      conditions.push('LOWER(d.name) = LOWER(?)');
      params.push(String(depot).trim());
    }

    let orderBy = SORT_WHITELIST.id;
    if (sort) {
      if (!Object.hasOwn(SORT_WHITELIST, sort)) {
        throw new ApiError(400, 'INVALID_SORT', `Unsupported sort option: ${sort}`);
      }
      orderBy = SORT_WHITELIST[sort];
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT
        e.equipment_id,
        e.name,
        c.name AS category_name,
        d.name AS depot_name,
        e.daily_rate,
        e.status
      FROM equipment e
      JOIN categories c ON e.category_id = c.category_id
      JOIN depots d ON e.depot_id = d.depot_id
      ${whereClause}
      ORDER BY ${orderBy}
    `;

    const [rows] = await this.pool.execute(sql, params);
    return rows;
  }

  // FIND SINGLE EQUIPMENT ITEM BY PRIMARY KEY
  async findById(id) {
    const sql = `
      SELECT
        e.equipment_id,
        e.name,
        c.name AS category_name,
        d.name AS depot_name,
        e.daily_rate,
        e.status
      FROM equipment e
      JOIN categories c ON e.category_id = c.category_id
      JOIN depots d ON e.depot_id = d.depot_id
      WHERE e.equipment_id = ?
    `;
    const [rows] = await this.pool.execute(sql, [id]);
    return rows[0] || null;
  }

  // CHECK IF DUPLICATE EQUIPMENT EXISTS IN SAME DEPOT
  async existsDuplicate(name, depotName, excludeId = null) {
    const params = [name, depotName];
    let excludeSql = '';
    if (excludeId !== null) {
      excludeSql = 'AND e.equipment_id <> ?';
      params.push(excludeId);
    }

    const sql = `
      SELECT e.equipment_id
      FROM equipment e
      JOIN depots d ON e.depot_id = d.depot_id
      WHERE LOWER(e.name) = LOWER(?) AND LOWER(d.name) = LOWER(?) ${excludeSql}
      LIMIT 1
    `;
    const [rows] = await this.pool.execute(sql, params);
    return rows.length > 0;
  }

  // INSERT NEW EQUIPMENT RECORD
  async create({ name, serialNumber, category, depot, dailyRate, status }) {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();

      const categoryId = await this.resolveCategoryId(connection, category);
      const depotId = await this.resolveDepotId(connection, depot);
      const dbStatus = status === 'available' ? 'available' : 'maintenance';
      const generatedSerial = serialNumber || `SN-${Date.now()}`;

      const [result] = await connection.execute(
        'INSERT INTO equipment (name, serial_number, category_id, depot_id, daily_rate, status) VALUES (?, ?, ?, ?, ?, ?)',
        [name, generatedSerial, categoryId, depotId, dailyRate, dbStatus]
      );

      await connection.commit();
      return this.findById(result.insertId);
    } catch (error) {
      await connection.rollback();
      if (error.code === 'ER_DUP_ENTRY') {
        const conflictError = new Error('Equipment with this name or serial number already exists');
        conflictError.statusCode = 409;
        conflictError.code = 'DUPLICATE_EQUIPMENT';
        throw conflictError;
      }
      throw error;
    } finally {
      connection.release();
    }
  }

  // UPDATE EXISTING EQUIPMENT RECORD (FULL OR PARTIAL)
  async update(id, fields) {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();

      const updates = [];
      const params = [];

      if ('name' in fields) {
        updates.push('name = ?');
        params.push(fields.name);
      }
      if ('category' in fields) {
        const categoryId = await this.resolveCategoryId(connection, fields.category);
        updates.push('category_id = ?');
        params.push(categoryId);
      }
      if ('depot' in fields) {
        const depotId = await this.resolveDepotId(connection, fields.depot);
        updates.push('depot_id = ?');
        params.push(depotId);
      }
      if ('dailyRate' in fields) {
        updates.push('daily_rate = ?');
        params.push(fields.dailyRate);
      }
      if ('status' in fields) {
        updates.push('status = ?');
        params.push(fields.status === 'available' ? 'available' : 'maintenance');
      }

      params.push(id);
      await connection.execute(
        `UPDATE equipment SET ${updates.join(', ')} WHERE equipment_id = ?`,
        params
      );

      await connection.commit();
      return this.findById(id);
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // DELETE EQUIPMENT RECORD; THROW 409 IF REFERENCED IN BOOKING_LINES
  async remove(id) {
    try {
      const [result] = await this.pool.execute(
        'DELETE FROM equipment WHERE equipment_id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      if (error && error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new ApiError(409, 'EQUIPMENT_REFERENCED', 'Cannot delete equipment referenced in booking history');
      }
      throw error;
    }
  }
}

module.exports = EquipmentRepository;