module.exports = {
  NOTIFICATION_TYPES: {
    SECURITY: "SECURITY",
    SYSTEM: "SYSTEM",
    EXPENSE_ALERT: "EXPENSE_ALERT",
    CROP_REMINDER: "CROP_REMINDER",
    CROP_PARTNERSHIP: "CROP_PARTNERSHIP",
  },

  TYPE_LABELS: {
    SECURITY: "Security Alert",
    SYSTEM: "System",
    EXPENSE_ALERT: "Expense Alert",
    CROP_REMINDER: "Crop Reminder",
    CROP_PARTNERSHIP: "Crop Partnership",
  },

  TYPE_ICONS: {
    SECURITY: "🔒",
    SYSTEM: "⚙️",
    EXPENSE_ALERT: "💰",
    CROP_REMINDER: "🌱",
    CROP_PARTNERSHIP: "🌱",
  },

  CROP_ICONS: {
    wheat: "wheat",
    cotton: "cotton",
    basmatiRice: "rice",
    riceIrri: "rice",
    maize: "maize",
    sugarcane: "sugarcane",
    potato: "potato",
    onion: "onion",
    tomato: "tomato",
    gram: "gram",
    mustard: "mustard",
    sunflower: "sunflower",
  },

  CROP_NAMES: [
    "Wheat", "Rice", "Cotton", "Sugarcane", "Maize", "Potato", "Tomato", "Onion",
    "Garlic", "Chili", "Peas", "Carrot", "Cauliflower", "Cabbage", "Spinach",
    "Okra", "Watermelon", "Melon", "Barley", "Gram", "Mustard", "Sunflower",
    "Groundnut", "Sesame", "Tobacco", "Banana", "Mango", "Citrus", "Other",
  ],

  ANIMAL_TYPES: ["cow", "buffalo", "goat", "sheep", "horse", "donkey", "hen", "other"],

  createSecurityNotification: async (farmerId, userAgent, ip, email, name) => {
    const Notification = require("../../models/Notification");
    await Notification.create({
      farmerId,
      type: "SECURITY",
      title: "New Login Detected",
      message: `A new login was detected from ${userAgent || "an unknown device"} at IP ${ip || "unknown"}.`,
      metadata: { email, name, ip, userAgent },
    });
  },
};
