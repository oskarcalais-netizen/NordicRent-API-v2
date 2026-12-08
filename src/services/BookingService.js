const { ApiError } = require('../utils/ApiError');
const { toApiBooking } = require('../utils/mappers');

// ALLOWED STATUS TRANSITIONS FOR BOOKINGS
const VALID_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['active', 'cancelled'],
  active: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
};

// BUSINESS LOGIC LAYER FOR BOOKINGS
class BookingService {
  constructor(repository) {
    this.repository = repository;
  }

  // LIST ALL BOOKINGS
  async list() {
    const records = await this.repository.findAll();
    return records.map(({ booking, lines }) => toApiBooking(booking, lines));
  }

  // GET SINGLE BOOKING BY ID
  async getById(id) {
    const record = await this.repository.findById(id);
    if (!record) {
      throw new ApiError(404, 'NOT_FOUND', `Booking ${id} not found`);
    }
    return toApiBooking(record.booking, record.lines);
  }

  // CREATE BOOKING WITH ATOMIC TRANSACTION
  async create(bookingInput) {
    const created = await this.repository.createTransactional(bookingInput);
    return toApiBooking(created.booking, created.lines);
  }

  // UPDATE BOOKING STATUS ACCORDING TO STATE TRANSITION RULES
  async updateStatus(id, nextStatus) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new ApiError(404, 'NOT_FOUND', `Booking ${id} not found`);
    }

    const currentStatus = existing.booking.status;
    if (currentStatus === nextStatus) {
      return toApiBooking(existing.booking, existing.lines);
    }

    const allowedNext = VALID_TRANSITIONS[currentStatus] || [];
    if (!allowedNext.includes(nextStatus)) {
      throw new ApiError(
        409,
        'INVALID_STATUS_TRANSITION',
        `Cannot transition booking from "${currentStatus}" to "${nextStatus}"`
      );
    }

    const updated = await this.repository.updateStatus(id, nextStatus);
    return toApiBooking(updated.booking, updated.lines);
  }
}

module.exports = BookingService;