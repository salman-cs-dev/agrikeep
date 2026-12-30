const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadSingleImage = (buffer, folder, mimetype = "image/jpeg") => {
    const safeMimeType = String(mimetype || "image/jpeg").split(";")[0];
    return cloudinary.uploader.upload(
        `data:${safeMimeType};base64,${buffer.toString("base64")}`,
        { folder, resource_type: "image" }
    );
};

const uploadMultipleImages = (buffers, folder, mimetype = "image/jpeg") =>
    Promise.all(buffers.map((buffer) => uploadSingleImage(buffer, folder, mimetype)));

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

const deleteConversationMedia = async (urls = []) => {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

    await Promise.all(
        (Array.isArray(urls) ? urls : []).map((url) => {
            try {
                const parsed = new URL(url);
                if (!cloudName || parsed.hostname !== "res.cloudinary.com" || !parsed.pathname.startsWith(`/${cloudName}/`)) {
                    return Promise.resolve();
                }

                const match = parsed.pathname.match(/\/upload\/(?:v\d+\/)?(conversations\/(?:images|audio)\/[^/]+)$/);
                if (!match) return Promise.resolve();

                const rawPublicId = match[1];
                const publicId = rawPublicId.replace(/\.[^/.]+$/, "");
                const resourceType = rawPublicId.startsWith("conversations/audio/") ? "video" : "image";

                return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
            } catch {
                return Promise.resolve();
            }
        })
    );
};

module.exports = {
    uploadSingleImage,
    uploadMultipleImages,
    uploadAudio,
    deleteImage,
    deleteMultipleImages,
    deleteConversationMedia,
};