const { Feedback } = require("../models/");
const { uploadSingleImage } = require("../config");
const { response } = require("../utils/helpers");
const { validateFeedback } = require("../utils/validators");

module.exports = {
  submitFeedback: async (req, res) => {
    const { value, error } = validateFeedback(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    if (!req.file) {
      return response.fail(res, "An image of the issue is required", 400);
    }

    const uploaded = await uploadSingleImage(req.file.buffer, "feedback", req.file.mimetype);

    const { name, phone, email, subject, description } = value;

    const feedback = await Feedback.create({
      farmer: req.farmer.id,
      name,
      phone,
      email,
      subject,
      description,
      image: {
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
      },
    });

    return response.success(res, "Feedback submitted successfully", 201, { feedback });
  },
}