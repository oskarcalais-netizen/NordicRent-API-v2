const express = require('express');
const asyncRoute = require('../middleware/asyncRoute');
const { requireJsonBody } = require('../middleware/requireJson');
const { parseId } = require('../utils/parseId');
const { validateEquipmentBody } = require('../validators/equipment.validator');

// ROUTES 2-7: EQUIPMENT CRUD ENDPOINTS
function createEquipmentRouter(equipmentService) {
  const router = express.Router();

  // GET /API/EQUIPMENT
  router.get('/equipment', asyncRoute(async (req, res) => {
    const { status, category, depot, sort } = req.query;
    const items = await equipmentService.list({ status, category, depot, sort });
    res.status(200).json(items);
  }));

  // GET /API/EQUIPMENT/:ID
  router.get('/equipment/:id', asyncRoute(async (req, res) => {
    const id = parseId(req.params.id, 'Equipment ID');
    const item = await equipmentService.getById(id);
    res.status(200).json(item);
  }));

  // POST /API/EQUIPMENT
  router.post('/equipment', requireJsonBody, asyncRoute(async (req, res) => {
    const validBody = validateEquipmentBody(req.body, { partial: false });
    const created = await equipmentService.create(validBody);
    res.status(201).location(`/api/equipment/${created.id}`).json(created);
  }));

  // PUT /API/EQUIPMENT/:ID
  router.put('/equipment/:id', requireJsonBody, asyncRoute(async (req, res) => {
    const id = parseId(req.params.id, 'Equipment ID');
    const validBody = validateEquipmentBody(req.body, { partial: false });
    const updated = await equipmentService.replace(id, validBody);
    res.status(200).json(updated);
  }));

  // PATCH /API/EQUIPMENT/:ID
  router.patch('/equipment/:id', requireJsonBody, asyncRoute(async (req, res) => {
    const id = parseId(req.params.id, 'Equipment ID');
    const validBody = validateEquipmentBody(req.body, { partial: true });
    const updated = await equipmentService.patch(id, validBody);
    res.status(200).json(updated);
  }));

  // DELETE /API/EQUIPMENT/:ID
  router.delete('/equipment/:id', asyncRoute(async (req, res) => {
    const id = parseId(req.params.id, 'Equipment ID');
    await equipmentService.remove(id);
    res.status(204).send();
  }));

  return router;
}

module.exports = createEquipmentRouter;