require('dotenv').config();
const dbManager = require('./src/db/db');
const ReportModel = require('./models/Report');
const { createApp } = require('./app');

const EquipmentRepository = require('./src/repositories/EquipmentRepository');
const LookupRepository = require('./src/repositories/LookupRepository');
const BookingRepository = require('./src/repositories/BookingRepository');
const ReportRepository = require('./src/repositories/ReportRepository');

const EquipmentService = require('./src/services/EquipmentService');
const BookingService = require('./src/services/BookingService');
const ReportService = require('./src/services/ReportService');

const createHealthRouter = require('./src/routes/health.routes');
const createLookupRouter = require('./src/routes/lookup.routes');
const createEquipmentRouter = require('./src/routes/equipment.routes');
const createBookingRouter = require('./src/routes/booking.routes');
const createReportRouter = require('./src/routes/report.routes');

const PORT = process.env.PORT || 3000;

async function startServer() {
  // 1. INITIALIZE DATABASES BEFORE ACCESSING CONNECTION POOL
  await dbManager.initMySQL();
  await dbManager.initMongoDB();

  // 2. INITIALIZE REPOSITORIES WITH MYSQL POOL AND MONGOOSE MODEL
  const pool = dbManager.getPool();
  const equipmentRepo = new EquipmentRepository(pool);
  const lookupRepo = new LookupRepository(pool);
  const bookingRepo = new BookingRepository(pool);
  const reportRepo = new ReportRepository(ReportModel);

  // 3. INITIALIZE SERVICES WITH DEPENDENCY INJECTION
  const equipmentService = new EquipmentService(equipmentRepo);
  const bookingService = new BookingService(bookingRepo);
  const reportService = new ReportService(reportRepo, equipmentRepo);

  // 4. CREATE EXPRESS APP WITH ALL V2 ROUTERS, SWAGGER UI, AND STATIC FRONTEND
  const app = createApp({
    healthRouter: createHealthRouter(),
    lookupRouter: createLookupRouter(lookupRepo),
    equipmentRouter: createEquipmentRouter(equipmentService),
    bookingRouter: createBookingRouter(bookingService),
    reportRouter: createReportRouter(reportService)
  });

  // 5. START LISTENING FOR HTTP REQUESTS
  app.listen(PORT, () => {
    console.log(`NORDICRENT API V2 RUNNING ON PORT ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('FAILED TO START SERVER:', err);
  process.exit(1);
});