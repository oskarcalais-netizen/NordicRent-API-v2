const express = require('express');
const asyncRoute = require('../middleware/asyncRoute');
const { requireJsonBody } = require('../middleware/requireJson');
const { parseId } = require('../utils/parseId');
const { validateBookingBody, validateBookingStatusBody } = require('../validators/booking.validator');

// ROUTES 10-13: BOOKING ENDPOINTS
function createBookingRouter(bookingService) {
  const router = express.Router();

  // GET /API/BOOKINGS
  router.get('/bookings', asyncRoute(async (_req, res) => {
    const bookings = await bookingService.list();
    res.status(200).json(bookings);
  }));

  // GET /API/BOOKINGS/:ID
  router.get('/bookings/:id', asyncRoute(async (req, res) => {
    const id = parseId(req.params.id, 'Booking ID');
    const booking = await bookingService.getById(id);
    res.status(200).json(booking);
  }));

  // POST /API/BOOKINGS
  router.post('/bookings', requireJsonBody, asyncRoute(async (req, res) => {
    const validBody = validateBookingBody(req.body);
    const created = await bookingService.create(validBody);
    res.status(201).location(`/api/bookings/${created.id}`).json(created);
  }));

  // PATCH /API/BOOKINGS/:ID/STATUS
  router.patch('/bookings/:id/status', requireJsonBody, asyncRoute(async (req, res) => {
    const id = parseId(req.params.id, 'Booking ID');
    const { status } = validateBookingStatusBody(req.body);
    const updated = await bookingService.updateStatus(id, status);
    res.status(200).json(updated);
  }));

  return router;
}

module.exports = createBookingRouter;