const { Farmer } = require("../models");
const { uploadSingleImage, deleteImage } = require("../config");
const { response, comparePassword, hashPassword, sanitizeFarmer } = require("../utils/helpers");
const {
  validateUpdateProfile,
  validateChangePassword,
  validateUpdateLocation,
} = require("../utils/validators");


module.exports = {
  getProfile: async (req, res) => {

    const farmer = await Farmer.findById(req.farmer.id);

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    return response.success(res, "farmer fetched successfully", 200, { farmer: sanitizeFarmer(farmer) });
  },
  updateProfile: async (req, res) => {
    const { value, error } = validateUpdateProfile(req.body);

    if (error) {
      return response.error(
        error.details.map((detail) => detail.message),
        400
      );
    }

    const { id: farmerId } = req.farmer;
    const { name, phone } = value;

    const farmer = await Farmer.findById(farmerId);

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    let uploadedImage = null;

    if (req.file) {
      const uploaded = await uploadSingleImage(req.file.buffer, "profiles", req.file.mimetype);

      uploadedImage = {
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
      };
    }

    const previousImagePublicId = farmer.profile_image_public_id;

    if (name !== undefined) farmer.name = name;
    if (phone !== undefined) farmer.phone = phone;

    if (uploadedImage) {
      farmer.profile_image = uploadedImage.url;
      farmer.profile_image_public_id = uploadedImage.public_id;
    }

    await farmer.save();

    if (uploadedImage && previousImagePublicId) {
      await deleteImage(previousImagePublicId);
    }

    return response.success(res, "Profile updated successfully", 200);
  },
  changePassword: async (req, res) => {
    const { value, error } = validateChangePassword(req.body);

    if (error) {
      return response.error(error.details.map((detail) => detail.message), 400);
    }

    const { id: farmerId } = req.farmer;
    const { currentPassword, newPassword } = value;

    const farmer = await Farmer.findById(farmerId);

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    if (!farmer.password) {
      return response.fail(res, "This account does not have a password set.", 400);
    }

    const isMatch = await comparePassword(currentPassword, farmer.password)

    if (!isMatch) {
      return response.fail(res, "Current password is incorrect", 400);
    }

    farmer.password = await hashPassword(newPassword)

    await farmer.save();

    return response.success(res, "Password updated successfully", 200);
  },
  updateLocation: async (req, res) => {
    const { value, error } = validateUpdateLocation(req.body);

    if (error) {
      return response.error(error.details.map((detail) => detail.message), 400);
    }

    const { id: farmerId } = req.farmer;
    const { label } = value;

    const farmer = await Farmer.findById(farmerId);

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    farmer.location = { label };

    await farmer.save();

    return response.success(res, "Location updated successfully", 200);
  },
}
