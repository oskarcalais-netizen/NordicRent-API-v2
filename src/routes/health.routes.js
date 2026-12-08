const express = require('express');

// ROUTE 1: API HEALTH CHECK
function createHealthRouter() {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  return router;
}

module.exports = createHealthRouter;