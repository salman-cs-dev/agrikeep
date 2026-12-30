const multer = require("multer");

const createUploadError = message => {
    const error = new Error(message);
    error.code = 400;
    return error;
};

const uploadMiddleware = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 2 * 1024 * 1024,
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (allowedTypes.includes(file.mimetype)) {
            return cb(null, true);
        }

        cb(createUploadError("Only JPG, JPEG, PNG and WEBP images are allowed."));
    },
});

const audioUploadMiddleware = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024,
    },

    fileFilter: (req, file, cb) => {
        if (file.mimetype && file.mimetype.startsWith("audio/")) {
            return cb(null, true);
        }

        cb(createUploadError("Only audio files are allowed."));
    },
});

module.exports = { uploadMiddleware, audioUploadMiddleware };
