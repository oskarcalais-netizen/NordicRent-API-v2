const { ApiError } = require('../utils/ApiError');

const EDITABLE_FIELDS = ['name', 'category', 'depot', 'dailyRate', 'status'];
const ALLOWED_STATUSES = ['available', 'unavailable'];

// ENSURE VALUE IS A PLAIN JSON OBJECT
function assertPlainObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'Request body must be a JSON object');
  }
}

// VALIDATE POST, PUT, AND PATCH PAYLOADS FOR EQUIPMENT
function validateEquipmentBody(body, { partial = false } = {}) {
  assertPlainObject(body);

  const providedKeys = Object.keys(body);

  // REJECT UNKNOWN OR READ-ONLY KEYS SUCH AS ID
  const unknownKeys = providedKeys.filter((key) => !EDITABLE_FIELDS.includes(key));
  if (unknownKeys.length > 0) {
    throw new ApiError(400, 'UNKNOWN_FIELDS', `Unknown field(s): ${unknownKeys.join(', ')}`);
  }

  if (partial) {
    if (providedKeys.length === 0) {
      throw new ApiError(400, 'EMPTY_PATCH', 'PATCH body must include at least one editable field');
    }
  } else {
    const missingKeys = EDITABLE_FIELDS.filter((key) => !(key in body));
    if (missingKeys.length > 0) {
      throw new ApiError(400, 'MISSING_FIELDS', `Missing required field(s): ${missingKeys.join(', ')}`);
    }
  }

  const clean = {};

  if ('name' in body) {
    if (typeof body.name !== 'string' || body.name.trim().length < 2 || body.name.trim().length > 80) {
      throw new ApiError(400, 'INVALID_NAME', 'name must be a string between 2 and 80 characters');
    }
    clean.name = body.name.trim();
  }

  if ('category' in body) {
    if (typeof body.category !== 'string' || body.category.trim().length < 2 || body.category.trim().length > 60) {
      throw new ApiError(400, 'INVALID_CATEGORY', 'category must be a string between 2 and 60 characters');
    }
    clean.category = body.category.trim();
  }

  if ('depot' in body) {
    if (typeof body.depot !== 'string' || body.depot.trim().length < 2 || body.depot.trim().length > 60) {
      throw new ApiError(400, 'INVALID_DEPOT', 'depot must be a string between 2 and 60 characters');
    }
    clean.depot = body.depot.trim();
  }

  if ('dailyRate' in body) {
    if (typeof body.dailyRate !== 'number' || !Number.isFinite(body.dailyRate) || body.dailyRate <= 0) {
      throw new ApiError(400, 'INVALID_DAILY_RATE', 'dailyRate must be a positive finite number');
    }
    clean.dailyRate = Math.round(body.dailyRate * 100) / 100;
  }

  if ('status' in body) {
    if (typeof body.status !== 'string' || !ALLOWED_STATUSES.includes(body.status)) {
      throw new ApiError(400, 'INVALID_STATUS', 'status must be either available or unavailable');
    }
    clean.status = body.status;
  }

  return clean;
}

module.exports = { validateEquipmentBody };