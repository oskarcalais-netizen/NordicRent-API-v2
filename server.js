require('dotenv').config();
const express = require('express');
const dbManager = require('./db');
const mysqlRoutes = require('./connections/mysql');
const mongodbRoutes = require('./connections/mongodb');

const app = express();
app.use(express.json());

// OPTIONAL HEALTH ROUTE
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// MOUNT DATABASE ROUTERS
app.use('/api', mysqlRoutes);
app.use('/api', mongodbRoutes);

// SERVER START
const PORT = process.env.PORT || 3000;
async function startServer() {
  await dbManager.initMySQL();
  await dbManager.initMongoDB();
  app.listen(PORT, () => console.log(`NordicRent API körs på port ${PORT}`));
}

startServer();