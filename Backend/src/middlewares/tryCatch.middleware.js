const { formattedErrorMessage } = require('../utils/helpers');

module.exports = function tryCatch(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (e) {
      console.log('Error:', e);
      const rawMessage = e?.response?.data?.message || e?.message || 'Something Went Wrong';
      return res.status(e?.response?.status || e?.code || 500).json({
        success: false,
        message: formattedErrorMessage(rawMessage),
        detailMessage: rawMessage,
      });
    }
  };
};
