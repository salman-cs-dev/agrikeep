const { Farmer, Product, Shop } = require("../models");
const { response, sanitizeProduct, sanitizeShop, filterQuery } = require("../utils/helpers");

const escapeRegex = value => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getLocationMatcher = location => {
  const regex = new RegExp(`^${escapeRegex(location)}$`, "i");
  return { $or: [{ city: regex }, { location: regex }] };
};

const getLocalShopIds = async farmerId => {
  const farmer = await Farmer.findById(farmerId).select("location").lean();

  if (!farmer) {
    return { farmer: null, shopIds: [] };
  }

  const location = farmer.location?.label;

  if (!location) {
    return { farmer, shopIds: [] };
  }

  const shopIds = await Shop.find({ is_active: true, ...getLocationMatcher(location) }).distinct("_id");

  return { farmer, shopIds };
};

const parseLimit = (value, fallback, max = 1000) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(Math.floor(parsed), max);
};

module.exports = {
  getProducts: async (req, res) => {
    const {
      searchText,
      search,
      category,
      shop: shopId,
      sort = "createdAt",
      featured,
      crop,
      limit,
    } = filterQuery(req);

    const searchTerm = String(search || searchText || "").trim();

    const { farmer, shopIds } = await getLocalShopIds(req.farmer.id);

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    if (!shopIds.length) {
      return response.success(res, "Products fetched successfully", 200, {
        products: [],
      });
    }

    const query = {
      is_active: true,
      shop: { $in: shopIds },
    };

    if (searchTerm) {
      const regex = new RegExp(escapeRegex(searchTerm), "i");
      query.$or = [
        { name: regex },
        { description: regex },
        { tags: regex },
        { best_for_crops: regex },
      ];
    }

    if (category) {
      query.category = category;
    }

    if (shopId) {
      if (!shopIds.some(id => String(id) === String(shopId))) {
        return response.success(res, "Products fetched successfully", 200, { products: [] });
      }
      query.shop = shopId;
    }

    if (featured === "true" || featured === true) {
      query.is_featured = true;
    }

    if (crop) {
      query.best_for_crops = new RegExp(escapeRegex(crop), "i");
    }

    const sortOptions = {
      createdAt: { createdAt: -1 },
      name: { name: 1 },
      price: { price: 1 },
      priceDesc: { price: -1 },
    };

    let productsQuery = Product.find(query)
      .populate("category", "name slug")
      .populate("shop", "name slug logo city location address phone")
      .sort(sortOptions[sort] || { createdAt: -1 });

    if (limit !== undefined) {
      productsQuery = productsQuery.limit(parseLimit(limit, 1000));
    }

    const products = await productsQuery.lean();

    return response.success(res, "Products fetched successfully", 200, {
      products: products.map(sanitizeProduct),
    });
  },

  getFeaturedProducts: async (req, res) => {
    const limit = parseLimit(req.query.limit, 3, 1000);

    const { farmer, shopIds } = await getLocalShopIds(req.farmer.id);

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    if (!shopIds.length) {
      return response.success(res, "Featured products fetched successfully", 200, { products: [] });
    }

    const products = await Product.find({
      is_active: true,
      is_featured: true,
      shop: { $in: shopIds },
    })
      .populate("category", "name slug")
      .populate("shop", "name slug logo city location address phone")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return response.success(res, "Featured products fetched successfully", 200, {
      products: products.map(sanitizeProduct),
    });
  },

  getProduct: async (req, res) => {
    const product = await Product.findOne({ _id: req.params.id, is_active: true })
      .populate("category", "name slug")
      .populate("shop", "name slug logo city location address phone email description opening_hours")
      .lean();

    if (!product) {
      return response.fail(res, "Product not found", 404);
    }

    return response.success(res, "Product fetched successfully", 200, { product: sanitizeProduct(product) });
  },

  getShop: async (req, res) => {
    const shop = await Shop.findOne({
      _id: req.params.id,
      is_active: true,
    }).lean();

    if (!shop) {
      return response.fail(res, "Shop not found", 404);
    }

    const productCount = await Product.countDocuments({ shop: shop._id, is_active: true });

    return response.success(res, "Shop fetched successfully", 200, {
      shop: {
        ...sanitizeShop(shop),
        productCount,
      },
    });
  },

  getShops: async (req, res) => {
    const { searchText, city } = filterQuery(req);

    const { farmer, shopIds } = await getLocalShopIds(req.farmer.id);

    if (!farmer) {
      return response.fail(res, "Farmer not found", 404);
    }

    if (!shopIds.length) {
      return response.success(res, "Shops fetched successfully", 200, { shops: [] });
    }

    const query = { is_active: true, _id: { $in: shopIds } };

    if (searchText) {
      query.$text = { $search: searchText };
    }

    if (city) {
      query.$or = getLocationMatcher(city).$or;
    }

    const shops = await Shop.find(query).sort({ createdAt: -1 }).lean();

    const productCounts = await Product.aggregate([
      {
        $match: {
          shop: { $in: shopIds },
          is_active: true,
        },
      },
      {
        $group: {
          _id: "$shop",
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map();

    productCounts.forEach(item => {
      countMap.set(String(item._id), item.count);
    });

    const shopsWithCounts = shops.map(shop => ({
      ...sanitizeShop(shop),
      productCount: countMap.get(String(shop._id)) || 0,
    }));

    return response.success(res, "Shops fetched successfully", 200, {
      shops: shopsWithCounts,
    });
  },
};
