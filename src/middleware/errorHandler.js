const { ApiError } = require('../utils/ApiError');

// CENTRALIZED FOUR-ARGUMENT EXPRESS ERROR HANDLER
function errorHandler(err, _req, res, _next) {
  // HANDLE PAYLOADS EXCEEDING 16KB LIMIT
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request body exceeds the 16 KB limit'
      }
    });
  }

  // HANDLE MALFORMED JSON SYNTAX ERRORS
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON in request body'
      }
    });
  }

  // HANDLE KNOWN APPLICATION ERRORS
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message
      }
    });
  }

  // LOG UNEXPECTED ERRORS INTERNALLY WITHOUT LEAKING STACK TRACES
  console.error('UNHANDLED SERVER ERROR:', err);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected server error occurred'
    }
  });
}

module.exports = errorHandler;