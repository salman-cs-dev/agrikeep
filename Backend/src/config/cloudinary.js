const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadSingleImage = (buffer, folder) =>
    cloudinary.uploader.upload(
        `data:application/octet-stream;base64,${buffer.toString("base64")}`,
        { folder, resource_type: "image" }
    );

const uploadMultipleImages = (buffers, folder) =>
    Promise.all(buffers.map((buffer) => uploadSingleImage(buffer, folder)));

// Cloudinary treats audio files as the "video" resource type.
const uploadAudio = (buffer, folder, mimetype = "audio/webm") => {
    const safeMimeType = String(mimetype || "audio/webm").split(";")[0];
    return cloudinary.uploader.upload(
        `data:${safeMimeType};base64,${buffer.toString("base64")}`,
        { folder, resource_type: "video" }
    );
};

const deleteImage = (publicId) =>
    cloudinary.uploader.destroy(publicId, { resource_type: "image" });

const deleteMultipleImages = (publicIds) =>
    Promise.all(publicIds.map((publicId) => deleteImage(publicId)));

module.exports = {
    uploadSingleImage,
    uploadMultipleImages,
    uploadAudio,
    deleteImage,
    deleteMultipleImages,
};