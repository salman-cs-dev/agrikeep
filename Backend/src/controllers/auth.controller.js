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

const getJwtSecret = () => process.env.JWT_SECRET || process.env.SESSION_SECRET;

const normalizeEmail = email => String(email || "").trim().toLowerCase();

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
});

const signEmailVerificationToken = email => {
  const jwtSecret = getJwtSecret();
  if (!jwtSecret) return null;

  return jwt.sign(
    {
      farmerEmail: email,
      purpose: "email_verification",
    },
    jwtSecret,
    { expiresIn: "1h" },
  );
};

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

    const { name, password } = value;
    const email = normalizeEmail(value.email);

    const existingFarmer = await Farmer.findOne({ email });

    if (existingFarmer?.is_verified) {
      return response.fail(res, "This Email already registered.", 400);
    }

    if (!getJwtSecret()) {
      return response.fail(res, "Server authentication is not configured.", 500);
    }

    const hashedPassword = await hashPassword(password);
    const otp = generateOTP();
    const otpExpiry = generateOTPExpiry();

    let farmer;
    let isNewFarmer = false;

    if (existingFarmer) {
      existingFarmer.name = name;
      existingFarmer.password = hashedPassword;
      existingFarmer.verification_otp = otp;
      existingFarmer.verification_otp_expiry = otpExpiry;
      await existingFarmer.save();
      farmer = existingFarmer;
    } else {
      try {
        farmer = await Farmer.create({
          name,
          email,
          password: hashedPassword,
          verification_otp: otp,
          verification_otp_expiry: otpExpiry,
        });
        isNewFarmer = true;
      } catch (createError) {
        if (createError?.code === 11000) {
          return response.fail(res, "This Email already registered.", 400);
        }
        throw createError;
      }
    }

    try {
      await sendOTPEmail(email, name, otp);
    } catch (emailError) {
      console.error("Failed to send verification OTP email:", emailError?.message || emailError);

      if (isNewFarmer) {
        await Farmer.deleteOne({ _id: farmer._id });
      }

      return response.fail(
        res,
        "Unable to send verification email. Please try again later.",
        500
      );
    }

    const token = signEmailVerificationToken(email);

    return response.success(res, "Registration successful. OTP sent to your email.", 201, {
      token,
    });
  },
  verifyOTP: async (req, res) => {
    const { value, error } = validateVerifyOTP(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const { otp, verificationToken } = value;
    let email = value.email ? normalizeEmail(value.email) : "";

    if (verificationToken) {
      const jwtSecret = getJwtSecret();

      if (!jwtSecret) {
        return response.fail(res, "Server authentication is not configured.", 500);
      }

      let decoded;

      try {
        decoded = jwt.verify(verificationToken, jwtSecret);
      } catch (tokenError) {
        return response.fail(res, "Invalid or expired verification token.", 401);
      }

      if (decoded.purpose !== "email_verification" || !decoded.farmerEmail) {
        return response.fail(res, "Invalid verification token.", 401);
      }

      const tokenEmail = normalizeEmail(decoded.farmerEmail);

      if (email && email !== tokenEmail) {
        return response.fail(res, "Verification token does not match this email.", 400);
      }

      email = tokenEmail;
    }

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

    const { password } = value;
    const email = normalizeEmail(value.email);

    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return response.fail(res, "Invalid email or password.", 404);
    }

    if (!farmer.is_verified) {
      return response.fail(res, "Please verify your email first.", 401);
    }

    if (!farmer.password) {
      return response.fail(
        res,
        "This account was created with Google. Please sign in with Google or use Forgot Password to set a password.",
        401
      );
    }

    const isPasswordMatched = await comparePassword(password, farmer.password);

    if (!isPasswordMatched) {
      return response.fail(res, "Invalid email or password", 401);
    }

    farmer.lastLoginAt = new Date();
    await farmer.save();

    await createSession(req, farmer);

    const sanitized = sanitizeFarmer(farmer);

    return response.success(res, "Login successful.", 200, {
      user: sanitized,
      farmer: sanitized,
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
    const email = normalizeEmail(payload.email);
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

    const sanitized = sanitizeFarmer(farmer);

    return response.success(res, "Google authentication successful.", 200, {
      user: sanitized,
      farmer: sanitized,
    });
  },
  forgotPassword: async (req, res) => {
    const { value, error } = validateForgotPassword(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const email = normalizeEmail(value.email);

    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return response.fail(res, "Email not found.", 404);
    }

    const otp = generateOTP();
    const expiry = generateOTPExpiry();

    farmer.reset_otp = otp;
    farmer.reset_otp_expiry = expiry;

    await farmer.save();

    try {
      await sendPasswordResetOTPEmail(email, farmer.name, otp);
    } catch (emailError) {
      console.error("Failed to send password reset OTP email:", emailError?.message || emailError);
      return response.fail(
        res,
        "Unable to send password reset email. Please try again later.",
        500
      );
    }

    return response.success(res, "Password reset OTP sent to your email.", 200);
  },
  verifyPasswordResetOTP: async (req, res) => {
    const { value, error } = validateVerifyPasswordResetOTP(req.body);
    if (error) {
      return response.error(error.details.map(detail => detail.message), 400);
    }

    const jwtSecret = getJwtSecret();

    if (!jwtSecret) {
      return response.fail(res, "Server authentication is not configured.", 500);
    }

    const { otp } = value;
    const email = normalizeEmail(value.email);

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
      jwtSecret,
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

    const jwtSecret = getJwtSecret();

    if (!jwtSecret) {
      return response.fail(res, "Server authentication is not configured.", 500);
    }

    let decoded;

    try {
      decoded = jwt.verify(resetToken, jwtSecret);
    } catch (error) {
      return response.fail(res, "Invalid or expired reset token.", 401);
    }

    if (decoded.purpose !== "password_reset" || !decoded.farmerEmail) {
      return response.fail(res, "Invalid reset token.", 401);
    }

    const email = normalizeEmail(decoded.farmerEmail);
    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return response.fail(res, "Farmer not found.", 404);
    }

    farmer.password = await hashPassword(newPassword);
    farmer.is_verified = true;
    farmer.verification_otp = null;
    farmer.verification_otp_expiry = null;
    await farmer.save();

    if (req.sessionID) {
      await FarmerSession.deleteMany({ farmerId: farmer._id });
    }

    if (req.session) {
      return req.session.destroy(() => {
        res.clearCookie("sid_farmer", getCookieOptions());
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

    if (!req.session) {
      res.clearCookie("sid_farmer", getCookieOptions());
      return response.success(res, "Farmer logged out successfully.");
    }

    req.session.destroy(err => {
      if (err) {
        return response.fail(res, "Failed to logout", 500);
      }

      res.clearCookie("sid_farmer", getCookieOptions());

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
