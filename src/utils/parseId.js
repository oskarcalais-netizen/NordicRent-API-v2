const { ApiError } = require('./ApiError');

// PARSE AND VALIDATE POSITIVE MYSQL INT UNSIGNED IDENTIFIER
function parseId(raw, label = 'ID') {
  const text = String(raw ?? '').trim();
  const id = Number(text);

  if (!/^[1-9]\d*$/.test(text) || !Number.isSafeInteger(id) || id > 4294967295) {
    throw new ApiError(400, 'INVALID_ID', `${label} must be a positive integer`);
  }

  return id;
}

module.exports = { parseId };