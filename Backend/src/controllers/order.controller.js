const { Order, Product } = require("../models");
const { response, sanitizeOrder } = require("../utils/helpers");

const getOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = { farmer: req.farmer.id };

  if (status) query.status = status;

  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.max(1, Number(limit) || 20);

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate("shop", "name logo city location address phone")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber)
      .lean(),
    Order.countDocuments(query),
  ]);

  return response.success(res, "Orders fetched successfully", 200, {
    orders: orders.map(sanitizeOrder),
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total,
      totalPages: Math.ceil(total / limitNumber),
    },
  });
};

const getOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, farmer: req.farmer.id })
    .populate("shop", "name logo city location address phone")
    .lean();

  if (!order) {
    return response.fail(res, "Order not found", 404);
  }

  return response.success(res, "Order fetched successfully", 200, { order: sanitizeOrder(order) });
};

const cancelOrder = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, farmer: req.farmer.id });

  if (!order) {
    return response.fail(res, "Order not found", 404);
  }

  if (order.status !== "pending") {
    return response.fail(res, "Only pending orders can be cancelled", 400);
  }

  if (!order.stock_restored) {
    for (const item of order.items) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
    }
    order.stock_restored = true;
  }

  order.status = "cancelled";
  order.cancelled_at = new Date();
  order.status_history.push({
    status: "cancelled",
    note: req.body?.note || "Cancelled by farmer",
    changed_at: new Date(),
  });

  await order.save();
  await order.populate("shop", "name logo city location address phone");

  return response.success(res, "Order cancelled successfully", 200, {
    order: sanitizeOrder(order),
  });
};

module.exports = {
  getOrders,
  getOrder,
  cancelOrder,
};
