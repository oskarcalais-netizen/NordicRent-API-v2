const { ApiError } = require('../utils/ApiError');
const { parseId } = require('../utils/parseId');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_BOOKING_STATUSES = ['pending', 'confirmed', 'active', 'completed', 'cancelled'];

// VALIDATE POST PAYLOAD FOR NEW BOOKING
function validateBookingBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'Request body must be a JSON object');
  }

  const allowedKeys = ['customerId', 'startDate', 'endDate', 'items'];
  const unknownKeys = Object.keys(body).filter((key) => !allowedKeys.includes(key));
  if (unknownKeys.length > 0) {
    throw new ApiError(400, 'UNKNOWN_FIELDS', `Unknown field(s): ${unknownKeys.join(', ')}`);
  }

  const customerId = parseId(body.customerId, 'customerId');

  if (typeof body.startDate !== 'string' || !DATE_REGEX.test(body.startDate) || Number.isNaN(Date.parse(body.startDate))) {
    throw new ApiError(400, 'INVALID_START_DATE', 'startDate must be a valid YYYY-MM-DD date');
  }

  if (typeof body.endDate !== 'string' || !DATE_REGEX.test(body.endDate) || Number.isNaN(Date.parse(body.endDate))) {
    throw new ApiError(400, 'INVALID_END_DATE', 'endDate must be a valid YYYY-MM-DD date');
  }

  if (body.startDate > body.endDate) {
    throw new ApiError(400, 'INVALID_DATE_RANGE', 'endDate cannot be earlier than startDate');
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new ApiError(400, 'EMPTY_ITEMS', 'items must be a non-empty array');
  }

  const cleanItems = body.items.map((item, idx) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new ApiError(400, 'INVALID_ITEM', `items[${idx}] must be an object`);
    }
    const equipmentId = parseId(item.equipmentId, `items[${idx}].equipmentId`);
    const quantity = item.quantity === undefined ? 1 : Number(item.quantity);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      throw new ApiError(400, 'INVALID_QUANTITY', `items[${idx}].quantity must be a positive integer`);
    }

    return { equipmentId, quantity };
  });

  return {
    customerId,
    startDate: body.startDate,
    endDate: body.endDate,
    items: cleanItems
  };
}

// VALIDATE PATCH PAYLOAD FOR BOOKING STATUS UPDATE
function validateBookingStatusBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'Request body must be a JSON object');
  }

  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== 'status') {
    throw new ApiError(400, 'INVALID_BODY', 'Body must contain only the status field');
  }

  if (typeof body.status !== 'string' || !ALLOWED_BOOKING_STATUSES.includes(body.status)) {
    throw new ApiError(400, 'INVALID_STATUS', `status must be one of: ${ALLOWED_BOOKING_STATUSES.join(', ')}`);
  }

  return { status: body.status };
}

module.exports = {
  validateBookingBody,
  validateBookingStatusBody
};