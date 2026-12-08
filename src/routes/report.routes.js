const express = require('express');
const asyncRoute = require('../middleware/asyncRoute');
const { requireJsonBody } = require('../middleware/requireJson');
const { parseId } = require('../utils/parseId');
const { validateReportBody } = require('../validators/report.validator');

// ROUTES 14-15: MONGODB EQUIPMENT REPORT ENDPOINTS
function createReportRouter(reportService) {
  const router = express.Router();

  // POST /API/REPORTS
  router.post('/reports', requireJsonBody, asyncRoute(async (req, res) => {
    const validBody = validateReportBody(req.body);
    const created = await reportService.create(validBody);
    res.status(201).location(`/api/reports/equipment/${created.equipmentId}`).json(created);
  }));

  // GET /API/REPORTS/EQUIPMENT/:ID
  router.get('/reports/equipment/:id', asyncRoute(async (req, res) => {
    const equipmentId = parseId(req.params.id, 'Equipment ID');
    const reports = await reportService.listByEquipmentId(equipmentId);
    res.status(200).json(reports);
  }));

  return router;
}

module.exports = createReportRouter;