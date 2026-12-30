
module.exports = {
  createSecurityNotification: async (userId, userAgent, ip, email, name) => {
    await Notification.create({
      userId,
      type: NOTIFICATION_TYPES.SECURITY,
      title: "New Login Detected",
      message: `A new login was detected from ${userAgent} at IP ${ip}.`,
      metadata: { email, name, ip, userAgent }
    });
  },
  NOTIFICATION_TYPES: {
    SECURITY: "SECURITY",
    SYSTEM: "SYSTEM",
    EXPENSE_ALERT: "EXPENSE_ALERT",
    CROP_REMINDER: "CROP_REMINDER"
  },

  TYPE_LABELS: {
    SECURITY: "Security Alert",
    SYSTEM: "System",
    EXPENSE_ALERT: "Expense Alert",
    CROP_REMINDER: "Crop Reminder"
  },

  TYPE_ICONS: {
    SECURITY: "🔒",
    SYSTEM: "⚙️",
    EXPENSE_ALERT: "💰",
    CROP_REMINDER: "🌱"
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
    sunflower: "sunflower"
  },
  CROP_NAMES: [
    "Wheat", "Rice", "Cotton", "Sugarcane", "Maize", "Potato", "Tomato", "Onion",
    "Garlic", "Chili", "Peas", "Carrot", "Cauliflower", "Cabbage", "Spinach",
    "Okra", "Watermelon", "Melon", "Barley", "Gram", "Mustard", "Sunflower",
    "Groundnut", "Sesame", "Tobacco", "Banana", "Mango", "Citrus", "Other"
  ],
  NOTIFICATION_TYPES: {
    SECURITY: "SECURITY",
    SYSTEM: "SYSTEM",
    EXPENSE_ALERT: "EXPENSE_ALERT",
    CROP_REMINDER: "CROP_REMINDER"
  },
  TYPE_LABELS: {
    SECURITY: "Security Alert",
    SYSTEM: "System",
    EXPENSE_ALERT: "Expense Alert",
    CROP_REMINDER: "Crop Reminder"
  },
  TYPE_ICONS: {
    SECURITY: "🔒",
    SYSTEM: "⚙️",
    EXPENSE_ALERT: "💰",
    CROP_REMINDER: "🌱"
  },
  ANIMAL_TYPES: ["cow", "buffalo", "goat", "sheep", "horse", "donkey", "hen", "other"],
  CROP_NAMES: [
    "Wheat", "Rice", "Cotton", "Sugarcane", "Maize", "Potato", "Tomato", "Onion",
    "Garlic", "Chili", "Peas", "Carrot", "Cauliflower", "Cabbage", "Spinach",
    "Okra", "Watermelon", "Melon", "Barley", "Gram", "Mustard", "Sunflower",
    "Groundnut", "Sesame", "Tobacco", "Banana", "Mango", "Citrus", "Other"
  ],
}