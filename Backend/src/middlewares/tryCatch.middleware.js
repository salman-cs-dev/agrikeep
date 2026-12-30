const { formattedErrorMessage } = require('../utils/helpers');

const getErrorStatus = e => {
  const candidates = [e?.response?.status, e?.status, e?.statusCode];
  const numericStatus = candidates.find(value => Number.isInteger(value) && value >= 400 && value <= 599);

  if (numericStatus) return numericStatus;

  if (Number.isInteger(e?.code) && e.code >= 400 && e.code <= 599) return e.code;

  if (e?.name === 'CastError' || e?.name === 'ValidationError' || e?.name === 'MulterError') {
    return 400;
  }

  return 500;
};

const getErrorMessage = e => {
  if (e?.name === 'CastError') return 'Invalid identifier.';

  if (e?.name === 'ValidationError') {
    const firstError = Object.values(e.errors || {})[0];
    return firstError?.message || 'Validation failed.';
  }

  if (e?.name === 'MulterError') {
    return e.code === 'LIMIT_FILE_SIZE'
      ? 'File size exceeds the allowed limit.'
      : e.message || 'File upload failed.';
  }

  if (e?.code === 11000) return 'A record with the same value already exists.';

  return e?.response?.data?.message || e?.message || 'Something Went Wrong';
};

module.exports = function tryCatch(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (e) {
      console.log('Error:', e);
      const status = getErrorStatus(e);
      const rawMessage = getErrorMessage(e);
      return res.status(status).json({
        success: false,
        message: formattedErrorMessage(rawMessage),
        detailMessage: rawMessage,
      });
    }
  };
};
