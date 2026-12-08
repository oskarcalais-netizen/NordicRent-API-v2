const mysql = require('mysql2/promise');
const mongoose = require('mongoose');

class DatabaseManager {
  constructor() {
    this.pool = null;
  }

  // INITIATE MYSQL POOL
  async initMySQL() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'nordic_app',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'nordicrent_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    console.log('MySQL Connection Pool skapad.');
  }

  // INITIATE MONGODB
  async initMongoDB() {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/nordicrent_reports';
    await mongoose.connect(mongoUri);
    console.log('MongoDB ansluten via Mongoose.');
  }

  getPool() {
    if (!this.pool) throw new Error('MySQL pool ej initierad');
    return this.pool;
  }
}

module.exports = new DatabaseManager();