const roundCurrency = value => Math.round((Number(value) || 0) * 100) / 100;

const getFinalPrice = product => {
    const price = Number(product.price) || 0;
    const discount = Number(product.discount) || 0;
    return roundCurrency(price - (price * discount) / 100);
};

const generateOrderNumber = () => {
    const now = new Date();
    const date = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("");
    const random = Math.floor(1000 + Math.random() * 9000);
    return `ORD-${date}-${random}`;
};

module.exports = {
    generateOrderNumber,
    getFinalPrice,
    roundCurrency,
    sanitizeFarmer: (farmer) => ({
        id: farmer._id,
        name: farmer.name,
        email: farmer.email,
        phone: farmer.phone,
        location: farmer.location,
        profile_image: farmer.profile_image,
        is_verified: farmer.is_verified,
    }),
    sanitizeShop: shop => ({
        id: shop._id,
        name: shop.name,
        slug: shop.slug,
        city: shop.city,
        location: shop.location || shop.city,
        address: shop.address,
        phone: shop.phone,
        email: shop.email,
        description: shop.description,
        logo: shop.logo,
        openingHours: shop.opening_hours,
        isActive: shop.is_active,
        isVerified: shop.is_verified,
        productCount: shop.productCount,
    }),
    sanitizeProduct: product => {
        const price = Number(product.price) || 0;
        const discount = Number(product.discount) || 0;
        const finalPrice = getFinalPrice(product);

        return {
            id: product._id,
            name: product.name,
            slug: product.slug,
            description: product.description,
            price,
            discount,
            discountAmount: roundCurrency(price - finalPrice),
            finalPrice,
            compareAtPrice: product.compare_at_price,
            bestForCrops: product.best_for_crops || [],
            sku: product.sku,
            stock: product.stock,
            images: product.images || [],
            isActive: product.is_active,
            isFeatured: product.is_featured,
            tags: product.tags || [],
            category: product.category,
            shop: product.shop,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt,
        };
    },
    sanitizeCart: cart => ({
        id: cart._id,
        items: cart.items || [],
        updatedAt: cart.updatedAt,
    }),
    sanitizeOrder: order => ({
        id: order._id,
        orderNumber: order.order_number,
        channel: order.channel,
        status: order.status,
        paymentMethod: order.payment_method,
        paymentStatus: order.payment_status,
        customer: order.customer,
        shop: order.shop,
        farmer: order.farmer,
        items: (order.items || []).map(item => ({
            product: item.product,
            name: item.name,
            price: item.price,
            originalPrice: item.original_price,
            discount: item.discount,
            quantity: item.quantity,
            subtotal: item.subtotal,
        })),
        itemsTotal: order.items_total,
        discountTotal: order.discount_total,
        totalAmount: order.total_amount,
        notes: order.notes,
        statusHistory: (order.status_history || []).map(entry => ({
            status: entry.status,
            note: entry.note,
            changedAt: entry.changed_at,
        })),
        deliveredAt: order.delivered_at,
        cancelledAt: order.cancelled_at,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
    }),
};
