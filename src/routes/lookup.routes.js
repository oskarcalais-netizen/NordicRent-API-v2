const express = require('express');
const asyncRoute = require('../middleware/asyncRoute');

// ROUTES 8 & 9: CATEGORIES AND DEPOTS LOOKUPS
function createLookupRouter(lookupRepository) {
  const router = express.Router();

  router.get('/categories', asyncRoute(async (_req, res) => {
    const categories = await lookupRepository.findAllCategories();
    res.status(200).json(categories);
  }));

  router.get('/depots', asyncRoute(async (_req, res) => {
    const depots = await lookupRepository.findAllDepots();
    res.status(200).json(depots);
  }));

  return router;
}

module.exports = createLookupRouter;