const express = require('express');
const router = express.Router();
const Report = require('../models/Report');

// -------------------------------------------------------------
// MONGODB ROUTES (FLEXIBLE STATUS REPORTS)
// -------------------------------------------------------------

// 6. POST /api/reports (SAVE MONGODB DOCUMENT)
router.post('/reports', async (req, res) => {
  try {
    const report = new Report(req.body);
    await report.save();
    res.status(201).json({ success: true, data: report });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// 7. GET /api/reports/equipment/:id (FETCH MONGODB DOCUMENT BASED ON APPLICATION REFERENCE)
router.get('/reports/equipment/:id', async (req, res) => {
  try {
    const reports = await Report.find({ equipmentId: Number(req.params.id) }).sort({ createdAt: -1 });
    res.json({ success: true, count: reports.length, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;