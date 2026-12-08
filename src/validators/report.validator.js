const { ApiError } = require('../utils/ApiError');
const { parseId } = require('../utils/parseId');

// VALIDATE POST PAYLOAD FOR MONGODB EQUIPMENT REPORT
function validateReportBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY', 'Request body must be a JSON object');
  }

  const allowedKeys = ['equipmentId', 'notes', 'checklist', 'damageFlag'];
  const unknownKeys = Object.keys(body).filter((key) => !allowedKeys.includes(key));
  if (unknownKeys.length > 0) {
    throw new ApiError(400, 'UNKNOWN_FIELDS', `Unknown field(s): ${unknownKeys.join(', ')}`);
  }

  const equipmentId = parseId(body.equipmentId, 'equipmentId');

  if (typeof body.notes !== 'string' || body.notes.trim().length < 2 || body.notes.trim().length > 1000) {
    throw new ApiError(400, 'INVALID_NOTES', 'notes must be a string between 2 and 1000 characters');
  }

  if (!Array.isArray(body.checklist) || body.checklist.some((entry) => typeof entry !== 'string' || !entry.trim())) {
    throw new ApiError(400, 'INVALID_CHECKLIST', 'checklist must be an array of non-empty strings');
  }

  if (typeof body.damageFlag !== 'boolean') {
    throw new ApiError(400, 'INVALID_DAMAGE_FLAG', 'damageFlag must be a boolean (true or false)');
  }

  return {
    equipmentId,
    notes: body.notes.trim(),
    checklist: body.checklist.map((item) => item.trim()),
    damageFlag: body.damageFlag
  };
}

module.exports = { validateReportBody };