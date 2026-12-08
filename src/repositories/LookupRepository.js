// DATA ACCESS FOR CATEGORIES AND DEPOTS LOOKUP TABLES
class LookupRepository {
  constructor(pool) {
    this.pool = pool;
  }

  // FETCH ALL CATEGORIES SORTED BY ID
  async findAllCategories() {
    const [rows] = await this.pool.execute(
      'SELECT category_id AS id, name FROM categories ORDER BY category_id ASC'
    );
    return rows.map((row) => ({ id: Number(row.id), name: String(row.name) }));
  }

  // FETCH ALL DEPOTS SORTED BY ID
  async findAllDepots() {
    const [rows] = await this.pool.execute(
      'SELECT depot_id AS id, name FROM depots ORDER BY depot_id ASC'
    );
    return rows.map((row) => ({ id: Number(row.id), name: String(row.name) }));
  }
}

module.exports = LookupRepository;