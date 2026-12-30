const { Cart, Farmer, Order, Product, Shop } = require("../models");
const {
  response,
  generateOrderNumber,
  getFinalPrice,
  roundCurrency,
  sanitizeProduct,
  sanitizeOrder,
} = require("../utils/helpers");

const buildOrderNumber = async () => {
  let orderNumber = generateOrderNumber();

  while (await Order.exists({ order_number: orderNumber })) {
    orderNumber = generateOrderNumber();
  }

  return orderNumber;
};

const getOrCreateCart = async farmerId => {
  let cart = await Cart.findOne({ farmer: farmerId });

  if (!cart) {
    cart = await Cart.create({ farmer: farmerId, items: [] });
  }

  return cart;
};

const populateCart = cart =>
  cart.populate([
    {
      path: "items.product",
      select: "name description price discount stock images is_active shop category",
      populate: [
        { path: "shop", select: "name logo city location address phone is_active" },
        { path: "category", select: "name slug" },
      ],
    },
  ]);

const buildCartView = cart => {
  const items = (cart.items || [])
    .filter(item => item.product && item.product.is_active)
    .map(item => {
      const product = item.product;
      const originalPrice = Number(product.price) || 0;
      const finalPrice = getFinalPrice(product);
      const discount = Number(product.discount) || 0;

      return {
        product: sanitizeProduct(product),
        quantity: item.quantity,
        originalPrice,
        finalPrice,
        discount,
        lineTotal: roundCurrency(finalPrice * item.quantity),
        lineDiscount: roundCurrency((originalPrice - finalPrice) * item.quantity),
        availableStock: product.stock,
      };
    });

  const itemsTotal = roundCurrency(items.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0));
  const grandTotal = roundCurrency(items.reduce((sum, item) => sum + item.lineTotal, 0));

  const shopMap = new Map();

  items.forEach(item => {
    const shop = item.product.shop;

    if (!shop) return;

    const shopId = String(shop._id);

    if (!shopMap.has(shopId)) {
      shopMap.set(shopId, {
        shop,
        items: [],
        itemsTotal: 0,
        grandTotal: 0,
      });
    }

    const group = shopMap.get(shopId);
    group.items.push(item);
    group.itemsTotal = roundCurrency(group.itemsTotal + item.originalPrice * item.quantity);
    group.grandTotal = roundCurrency(group.grandTotal + item.lineTotal);
  });

  return {
    id: cart._id,
    items,
    shops: Array.from(shopMap.values()),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    itemsTotal,
    discountTotal: roundCurrency(itemsTotal - grandTotal),
    grandTotal,
    updatedAt: cart.updatedAt,
  };
};

const getCart = async (req, res) => {
  const cart = await getOrCreateCart(req.farmer.id);
  await populateCart(cart);

  return response.success(res, "Cart fetched successfully", 200, { cart: buildCartView(cart) });
};

const addItem = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const parsedQuantity = Number(quantity);

  if (!productId) {
    return response.fail(res, "productId is required", 400);
  }

  if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
    return response.fail(res, "quantity must be a positive integer", 400);
  }

  const product = await Product.findOne({ _id: productId, is_active: true }).lean();

  if (!product) {
    return response.fail(res, "Product not found", 404);
  }

  const shop = await Shop.findById(product.shop).lean();

  if (!shop || !shop.is_active) {
    return response.fail(res, "This product is no longer available", 400);
  }

  if (product.stock < parsedQuantity) {
    return response.fail(res, "Requested quantity is not available in stock", 400);
  }

  const cart = await getOrCreateCart(req.farmer.id);
  const existingItem = cart.items.find(item => String(item.product) === String(product._id));

  if (existingItem) {
    const newQuantity = existingItem.quantity + parsedQuantity;

    if (newQuantity > product.stock) {
      return response.fail(res, "Requested quantity exceeds available stock", 400);
    }

    existingItem.quantity = newQuantity;
    existingItem.added_at = new Date();
  } else {
    cart.items.push({ product: product._id, quantity: parsedQuantity });
  }

  await cart.save();
  await populateCart(cart);

  return response.success(res, "Item added to cart successfully", 200, { cart: buildCartView(cart) });
};

const updateItem = async (req, res) => {
  const { productId } = req.params;
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(quantity) || quantity < 0) {
    return response.fail(res, "quantity must be a non-negative integer", 400);
  }

  const cart = await getOrCreateCart(req.farmer.id);
  const itemIndex = cart.items.findIndex(item => String(item.product) === String(productId));

  if (itemIndex === -1) {
    return response.fail(res, "Item not found in cart", 404);
  }

  if (quantity === 0) {
    cart.items.splice(itemIndex, 1);
    await cart.save();
    await populateCart(cart);

    return response.success(res, "Item removed from cart successfully", 200, { cart: buildCartView(cart) });
  }

  const product = await Product.findOne({ _id: productId, is_active: true }).lean();

  if (!product) {
    return response.fail(res, "Product not found", 404);
  }

  if (quantity > product.stock) {
    return response.fail(res, "Requested quantity exceeds available stock", 400);
  }

  cart.items[itemIndex].quantity = quantity;
  await cart.save();
  await populateCart(cart);

  return response.success(res, "Cart updated successfully", 200, { cart: buildCartView(cart) });
};

const removeItem = async (req, res) => {
  const { productId } = req.params;
  const cart = await getOrCreateCart(req.farmer.id);
  const itemIndex = cart.items.findIndex(item => String(item.product) === String(productId));

  if (itemIndex === -1) {
    return response.fail(res, "Item not found in cart", 404);
  }

  cart.items.splice(itemIndex, 1);
  await cart.save();
  await populateCart(cart);

  return response.success(res, "Item removed from cart successfully", 200, { cart: buildCartView(cart) });
};

const clearCart = async (req, res) => {
  const cart = await getOrCreateCart(req.farmer.id);
  cart.items = [];
  await cart.save();

  return response.success(res, "Cart cleared successfully", 200, {
    cart: buildCartView(cart),
  });
};

const checkout = async (req, res) => {
  const { deliveryAddress, phone, notes } = req.body;

  const farmer = await Farmer.findById(req.farmer.id).lean();

  if (!farmer) {
    return response.fail(res, "Farmer not found", 404);
  }

  const address = deliveryAddress || farmer.location?.label;

  if (!address) {
    return response.fail(res, "Delivery address is required", 400);
  }

  const cart = await getOrCreateCart(req.farmer.id);
  await populateCart(cart);

  const availableItems = cart.items.filter(item => item.product && item.product.is_active);

  if (!availableItems.length) {
    return response.fail(res, "Your cart is empty", 400);
  }

  const shopGroups = new Map();

  for (const item of availableItems) {
    const product = item.product;

    if (!product.shop || !product.shop.is_active) {
      return response.fail(res, `${product.name} is no longer available`, 400);
    }

    if (product.stock < item.quantity) {
      return response.fail(res, `Insufficient stock for ${product.name}`, 400);
    }

    const shopId = String(product.shop._id);

    if (!shopGroups.has(shopId)) {
      shopGroups.set(shopId, []);
    }

    shopGroups.get(shopId).push(item);
  }

  const decremented = [];
  const createdOrders = [];

  try {
    for (const items of shopGroups.values()) {
      for (const item of items) {
        const updated = await Product.findOneAndUpdate(
          { _id: item.product._id, is_active: true, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );

        if (!updated) {
          throw new Error(`Insufficient stock for ${item.product.name}`);
        }

        decremented.push({ productId: item.product._id, quantity: item.quantity });
      }
    }

    for (const [shopId, items] of shopGroups.entries()) {
      const orderItems = items.map(item => {
        const originalPrice = Number(item.product.price) || 0;
        const unitPrice = getFinalPrice(item.product);

        return {
          product: item.product._id,
          name: item.product.name,
          price: unitPrice,
          original_price: originalPrice,
          discount: Number(item.product.discount) || 0,
          quantity: item.quantity,
          subtotal: roundCurrency(unitPrice * item.quantity),
        };
      });

      const itemsTotal = roundCurrency(orderItems.reduce((sum, item) => sum + item.original_price * item.quantity, 0));
      const totalAmount = roundCurrency(orderItems.reduce((sum, item) => sum + item.subtotal, 0));

      const order = await Order.create({
        order_number: await buildOrderNumber(),
        shop: shopId,
        farmer: farmer._id,
        channel: "online",
        customer: {
          name: farmer.name,
          phone: phone || farmer.phone || "",
          address,
        },
        items: orderItems,
        items_total: itemsTotal,
        discount_total: roundCurrency(itemsTotal - totalAmount),
        total_amount: totalAmount,
        status: "pending",
        payment_method: "cod",
        payment_status: "pending",
        notes: notes || "",
        status_history: [
          {
            status: "pending",
            note: "Order placed",
            changed_at: new Date(),
          },
        ],
      });

      createdOrders.push(order);
    }
  } catch (checkoutError) {
    for (const entry of decremented) {
      await Product.updateOne({ _id: entry.productId }, { $inc: { stock: entry.quantity } });
    }

    for (const order of createdOrders) {
      await order.deleteOne();
    }

    return response.fail(res, checkoutError.message, 400);
  }

  cart.items = [];
  await cart.save();

  await Order.populate(createdOrders, [
    { path: "shop", select: "name logo city location address phone" },
  ]);

  return response.success(res, "Order placed successfully", 201, {
    orders: createdOrders.map(sanitizeOrder),
  });
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  checkout,
};
