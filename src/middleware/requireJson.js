const { ApiError } = require('../utils/ApiError');

// ENFORCE APPLICATION/JSON CONTENT-TYPE ON WRITE OPERATIONS
function requireJsonBody(req, _res, next) {
  if (!req.is('application/json')) {
    return next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json'));
  }
  return next();
}

module.exports = { requireJsonBody };