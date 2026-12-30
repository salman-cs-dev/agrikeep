module.exports = {
  errorMiddleware: require("./error.middleware"),
  tryCatchMiddleware: require("./tryCatch.middleware"),
  verifyFarmerToken: require("./auth.middleware"),
  rateLimitMiddleware: require("./rateLimit.middleware"),
  uploadMiddleware: require("./upload.middleware").uploadMiddleware,
  audioUploadMiddleware: require("./upload.middleware").audioUploadMiddleware,
};
