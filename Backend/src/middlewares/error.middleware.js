module.exports = function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = [err?.status, err?.statusCode].find(
    value => Number.isInteger(value) && value >= 400 && value <= 599
  ) || 500;

  res.status(statusCode).json({
    success: false,
    message: err?.message || "Something Went Wrong",
    stack: process.env.NODE_ENV === "production" ? null : err?.stack,
  });
};
