const { Notification } = require("../models");
const { response } = require("../utils/helpers");

module.exports = {
  getNotifications: async (req, res) => {
    const notifications = await Notification.find({
      farmerId: req.farmer.id,
    })
      .sort({ createdAt: -1 })
      .lean();

    const unreadCount = await Notification.countDocuments({
      farmerId: req.farmer.id,
      isRead: false,
    });

    return response.success(res, "Notifications fetched successfully", 200, { notifications, unreadCount });
  },

  markAsRead: async (req, res) => {
    const { id } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: id, farmerId: req.farmer.id },
      { isRead: true },
      { new: true }
    ).lean();

    if (!notification) {
      return response.fail(res, "Notification not found", 404);
    }

    return response.success(res, "Notification marked as read", 200, { notification });
  },

  markAllAsRead: async (req, res) => {
    const result = await Notification.updateMany(
      { farmerId: req.farmer.id, isRead: false },
      { isRead: true }
    );

    return response.success(res, "All notifications marked as read", 200, {
      modifiedCount: result.modifiedCount,
    });
  },

  deleteNotification: async (req, res) => {
    const { id } = req.params;

    const notification = await Notification.findOneAndDelete({
      _id: id,
      farmerId: req.farmer.id
    }).lean();

    if (!notification) {
      return response.fail(res, "Notification not found", 404);
    }

    return response.success(res, "Notification deleted", 200);
  }
}