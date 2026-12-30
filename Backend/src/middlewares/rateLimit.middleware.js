const { rateLimit } = require("express-rate-limit");

const rateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 20, // Maximum 20 requests per IP per minute
  standardHeaders: "draft-8",
  legacyHeaders: false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please try again after 1 minute.",
    });
  },
});

module.exports = rateLimiter;