const cors = require("cors");

const corsOptions = cors({
  origin: (origin, callback) => {

    const allowedOrigins = (process.env.ALLOWED_REGIONS || "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);

    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
  ],

  credentials: true,
  optionsSuccessStatus: 204,
});

module.exports = { corsOptions };