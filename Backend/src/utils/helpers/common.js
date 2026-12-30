const bcrypt =  require("bcryptjs")

module.exports = {
  generateOTP: () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  },
  generateOTPExpiry: () => {
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 10);
    return expiry;
  },
  hashPassword: async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  },
  comparePassword: (password, hashedPassword) => bcrypt.compare(password, hashedPassword),
  formattedErrorMessage: message => {
    if (Array.isArray(message)) {
      return (message[0] || "Invalid request").replace(/"/g, "");
    }
    return message;
  },
};


