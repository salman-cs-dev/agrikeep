const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { Farmer, FarmerSession } = require("../models");
const { sendOTPEmail, sendPasswordResetOTPEmail } = require("../services");
const {
  response,
  generateOTP,
  generateOTPExpiry,
  hashPassword,
  comparePassword,
  sanitizeFarmer,
} = require("../utils/helpers");
const {
  validateRegister,
  validateLogin,
  validateVerifyOTP,
  validateGoogleAuth,
  validateForgotPassword,
  validateVerifyPasswordResetOTP,
  validateResetPassword,
} = require("../utils/validators");

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  "postmessage",
);

const MAX_SESSIONS = 3;

const createSession = async (req, farmer) => {
  req.session.farmer = {
    id: farmer._id,
  };

  req.session.cookie.maxAge = 7 * 24 * 60 * 60 * 1000;

  const existingSessions = await FarmerSession.find({ farmerId: farmer._id }).sort({ createdAt: 1 });

  if (existingSessions.length >= MAX_SESSIONS) {
    const sessionsToDelete = existingSessions.length - MAX_SESSIONS + 1;
    await FarmerSession.deleteMany({
      _id: {
        $in: existingSessions
          .slice(0, sessionsToDelete)
          .map(session => session._id),
      },
    });
  }

  await FarmerSession.findOneAndUpdate(
    { sessionId: req.sessionID },
    {
      farmerId: farmer._id,
      sessionId: req.sessionID,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

module.exports = {
  register: async (req, res) => {
    const { value, error } = validateRegister(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { name, email, password } = value;

    const existingFarmer = await Farmer.findOne({ email });

    if (existingFarmer) {
      return response.fail(res, "This Email already registered.", 400);
    }

    const hashedPassword = await hashPassword(password);
    const otp = generateOTP();
    const otpExpiry = generateOTPExpiry();

    await Farmer.create({
      name,
      email,
      password: hashedPassword,
      verification_otp: otp,
      verification_otp_expiry: otpExpiry,
    });
    await sendOTPEmail(email, name, otp);

    return response.success(res, "Registration successful. OTP sent to your email.", 201);
  },
  verifyOTP: async (req, res) => {
    const { value, error } = validateVerifyOTP(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { email, otp } = value;

    const farmer = await Farmer.findOne({ email, verification_otp: otp });

    if (!farmer) {
      return response.fail(res, "Invalid OTP or Email.", 400);
    }

    if (farmer.is_verified) {
      return response.fail(res, "Email is already verified.", 400);
    }

    if (!farmer.verification_otp_expiry || new Date() > new Date(farmer.verification_otp_expiry)) {
      return response.fail(res, "OTP has expired. Please request a new OTP.", 400);
    }

    farmer.is_verified = true;
    farmer.verification_otp = null;
    farmer.verification_otp_expiry = null;

    await farmer.save();

    return response.success(res, "Email verified successfully.", 200);
  },
  login: async (req, res) => {
    const { value, error } = validateLogin(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { email, password } = value;

    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return response.fail(res, "Invalid email or password.", 404);
    }

    if (!farmer.is_verified) {
      return response.fail(res, "Please verify your email first.", 401);
    }

    const isPasswordMatched = await comparePassword(password, farmer.password);

    if (!isPasswordMatched) {
      return response.fail(res, "Invalid email or password", 401);
    }

    farmer.lastLoginAt = new Date();
    await farmer.save();

    await createSession(req, farmer);

    return response.success(res, "Login successful.", 200, {
      farmer: sanitizeFarmer(farmer),
    });
  },
  googleAuth: async (req, res) => {
    const { value, error } = validateGoogleAuth(req.body);

    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { code } = value;

    const { tokens } = await googleClient.getToken(code);

    if (!tokens.id_token) {
      return response.fail(res, "Google ID token is missing.", 401);
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload?.email || !payload.email_verified || !payload.sub) {
      return response.fail(res, "Unable to verify Google account.", 401);
    }

    const googleId = payload.sub;
    const email = payload.email.toLowerCase();
    const name = payload.name;
    const picture = payload.picture;

    let farmer = await Farmer.findOne({
      $or: [{ googleId }, { email }],
    });

    if (!farmer) {
      farmer = await Farmer.create({
        googleId,
        email,
        name,
        profile_image: picture,
        is_verified: true,
      });
    } else {
      if (farmer.googleId && farmer.googleId !== googleId) {
        return response.fail(res, "This email is linked to another Google account.", 409);
      }

      if (!farmer.googleId) {
        farmer.googleId = googleId;
      }

      farmer.is_verified = true;

      if (name) farmer.name = name;
      if (picture) farmer.profile_image = picture;

      await farmer.save();
    }

    await createSession(req, farmer);

    return response.success(res, "Google authentication successful.", 200, {
      farmer: sanitizeFarmer(farmer),
    });
  },
  forgotPassword: async (req, res) => {
    const { value, error } = validateForgotPassword(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { email } = value;

    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return response.fail(res, "Email not found.", 404);
    }

    const otp = generateOTP();
    const expiry = generateOTPExpiry();

    farmer.reset_otp = otp;
    farmer.reset_otp_expiry = expiry;

    await farmer.save();

    await sendPasswordResetOTPEmail(email, farmer.name, otp);

    return response.success(res, "Password reset OTP sent to your email.", 200);
  },
  verifyPasswordResetOTP: async (req, res) => {
    const { value, error } = validateVerifyPasswordResetOTP(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { email, otp } = value;

    const farmer = await Farmer.findOne({ email, reset_otp: otp });

    if (!farmer) {
      return response.fail(res, "Invalid OTP or Email.", 400);
    }

    if (!farmer.reset_otp_expiry || new Date() > new Date(farmer.reset_otp_expiry)) {
      return response.fail(res, "OTP has expired. Please request a new OTP.", 400);
    }

    farmer.reset_otp = null;
    farmer.reset_otp_expiry = null;

    await farmer.save();

    const resetToken = jwt.sign(
      {
        farmerEmail: email,
        purpose: "password_reset",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "10m",
      },
    );

    return response.success(res, "OTP verified successfully.", 200, { resetToken });
  },
  resetPassword: async (req, res) => {
    const { value, error } = validateResetPassword(req.body);

    if (error) {
      return response.error(
        error.details.map(detail => detail.message),
        400
      );
    }

    const { resetToken, newPassword } = value;

    let decoded;

    try {
      decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch (error) {
      return response.fail(res, "Invalid or expired reset token.", 401);
    }

    if (decoded.purpose !== "password_reset" || !decoded.farmerEmail) {
      return response.fail(res, "Invalid reset token.", 401);
    }

    const farmer = await Farmer.findOne({ email: decoded.farmerEmail });

    if (!farmer) {
      return response.fail(res, "Farmer not found.", 404);
    }

    farmer.password = await hashPassword(newPassword);
    await farmer.save();

    if (req.sessionID) {
      await FarmerSession.deleteMany({ farmerId: farmer._id });
    }

    if (req.session) {
      return req.session.destroy(() => {
        res.clearCookie("sid_farmer");
        return response.success(res, "Password reset successful.", 200);
      });
    }

    return response.success(res, "Password reset successful.", 200);
  },
  logout: async (req, res) => {
    if (req.sessionID) {
      await FarmerSession.deleteOne({
        sessionId: req.sessionID,
      });
    }

    req.session.destroy(err => {
      if (err) {
        return response.fail(res, "Failed to logout", 500);
      }

      res.clearCookie("sid_farmer");

      return response.success(res, "Farmer logged out successfully.");
    });
  },
  getMe: async (req, res) => {
    const farmer = await Farmer.findById(req.farmer.id).lean();

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    return response.success(res, "Farmer fetched successfully", 200, {
      farmer: sanitizeFarmer(farmer),
    });
  },
};
