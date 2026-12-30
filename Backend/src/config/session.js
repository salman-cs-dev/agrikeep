const session = require("express-session");
const { MongoStore } = require("connect-mongo");

const sessionStore = MongoStore.create({
  mongoUrl: process.env.MONGO_URI,
  collectionName: "sessions",
  ttl: 7 * 24 * 60 * 60,
  autoRemove: "native",
});

const sessionMiddleware = session({
  name: "sid_farmer",
  secret: process.env.SESSION_SECRET || process.env.JWT_SECRET,
  resave: false,
  saveUninitialized: false,
  store: sessionStore,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  },
});

module.exports = { sessionMiddleware };