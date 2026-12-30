const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const { connectDB, corsOptions, sessionMiddleware } = require("./config");
const { rateLimitMiddleware, errorMiddleware  } = require("./middlewares");
const { startMandiRatesJob } = require("./jobs/mandiRates.job");

const app = express();

connectDB().then(() => {
  startMandiRatesJob();
});

app.use(helmet());
app.use(compression());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(corsOptions);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use(sessionMiddleware);

// app.use(rateLimitMiddleware);

const SERVICE_BASE_URL = '/api/v1/farmer';

app.get(SERVICE_BASE_URL, (req, res) => {
  res.status(200).json({
    success: true,
    message: "AgriKeep Farmer Service is running.",
  });
});

app.get(`${SERVICE_BASE_URL}/health`, (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Server is running.",
    uptime: process.uptime()
  });
});


app.use(SERVICE_BASE_URL, require("./routes"));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(errorMiddleware);

module.exports = app;
