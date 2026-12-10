const mongoose = require('mongoose');
const Order = require('../modules/order');
const Product = require('../modules/product');
const { SALES_PERIODS, createSalesPeriod } = require('../utils/salesPeriod');

exports.createOrder = async (req, res) => {
    const { items, ...orderDetails } = req.body;
    const idempotencyKey = req.get('Idempotency-Key');
    if (idempotencyKey) {
        const existing = await Order.findOne({ idempotencyKey, user: req.user._id });
        if (existing) return res.status(200).json(existing);
    }
    if (!orderDetails.customer || !orderDetails.address) {
        return res.status(400).json({ message: 'Customer and delivery address are required' });
    }
    const { customer, address } = orderDetails;
    if (
        typeof customer.name !== 'string' || !customer.name.trim() ||
        typeof customer.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) ||
        typeof customer.phone !== 'string' || !customer.phone.trim() ||
        typeof address.street !== 'string' || !address.street.trim() ||
        typeof address.city !== 'string' || !address.city.trim() ||
        typeof address.pincode !== 'string' || !/^[0-9]{6}$/.test(address.pincode)
    ) {
        return res.status(400).json({ message: 'Enter valid customer and delivery address details' });
    }
    if (!['cod', 'upi'].includes(orderDetails.paymentMethod)) {
        return res.status(400).json({ message: 'Payment method must be cod or upi' });
    }
    if (orderDetails.paymentMethod === 'upi' &&
        !/^[a-zA-Z0-9._-]{2,}@[a-zA-Z][a-zA-Z0-9.-]{1,}$/.test(orderDetails.upiId || '')) {
        return res.status(400).json({ message: 'A valid UPI ID is required for UPI orders' });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'At least one order item is required' });
    }

    const productIds = items.map((item) => item.productId);
    if (productIds.some((id) => !mongoose.isValidObjectId(id))) {
        return res.status(400).json({ message: 'Each order item must have a valid productId' });
    }
    if (new Set(productIds).size !== productIds.length) {
        return res.status(400).json({ message: 'Duplicate products must be combined into one item' });
    }
    if (items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) {
        return res.status(400).json({ message: 'Each item quantity must be a positive integer' });
    }

    const products = await Product.find({ _id: { $in: productIds } });
    if (products.length !== productIds.length) {
        return res.status(404).json({ message: 'One or more products were not found' });
    }

    const productById = new Map(products.map((product) => [product.id, product]));
    const orderItems = items.map(({ productId, quantity }) => {
        const product = productById.get(productId);
        if (product.stock < quantity) {
            throw Object.assign(new Error(`${product.name} does not have enough stock`), { status: 409 });
        }
        return {
            product: product._id,
            name: product.name,
            category: product.category,
            discountPercent: product.discountPercent,
            price: Math.round(product.price * (100 - product.discountPercent)) / 100,
            quantity
        };
    });
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const delivery = subtotal >= 999 ? 0 : 99;

    const reserved = [];
    try {
        for (const item of orderItems) {
            const updated = await Product.findOneAndUpdate(
                { _id: item.product, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { new: true }
            );
            if (!updated) throw Object.assign(new Error(`${item.name} is out of stock`), { status: 409 });
            reserved.push(item);
        }

        const order = await Order.create({
            ...orderDetails,
            user: req.user._id,
            idempotencyKey,
            items: orderItems,
            subtotal,
            delivery,
            total: subtotal + delivery,
            paymentStatus: 'pending'
        });
        res.status(201).json(order);
    } catch (error) {
        await Promise.all(reserved.map((item) =>
            Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
        ));
        throw error;
    }
};

exports.getMyOrders = async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
};

exports.getOrderById = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
    }
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.status(200).json(order);
};

exports.cancelMyOrder = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
    }
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
        return res.status(409).json({ message: `A ${order.status} order cannot be cancelled` });
    }

    await Promise.all(order.items.map((item) =>
        Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
    ));
    order.status = 'cancelled';
    if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
    await order.save();
    res.status(200).json(order);
};

exports.getAllOrders = async (req, res) => {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const [orders, total] = await Promise.all([
        Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
        Order.countDocuments(filter)
    ]);
    res.status(200).json({ items: orders, page, limit, total, pages: Math.ceil(total / limit) });
};

exports.updateOrderStatus = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: 'Invalid order ID' });
    }
    if (!['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'].includes(req.body.status)) {
        return res.status(400).json({ message: 'Invalid order status' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.body.status === 'cancelled' && order.status !== 'cancelled') {
        await Promise.all(order.items.map((item) =>
            Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } })
        ));
        if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
    }
    order.status = req.body.status;
    await order.save();
    res.status(200).json(order);
};

exports.getSalesAnalytics = async (req, res) => {
    const period = req.query.period === undefined ? 'month' : req.query.period;
    if (typeof period !== 'string' || !SALES_PERIODS.has(period)) {
        return res.status(400).json({ message: 'Period must be day, month, or year' });
    }

    const timeZone = req.query.timeZone === undefined ? 'UTC' : req.query.timeZone;
    if (typeof timeZone !== 'string' || !timeZone.trim()) {
        return res.status(400).json({ message: 'Enter a valid time zone' });
    }
    let salesPeriod;
    try {
        salesPeriod = createSalesPeriod(period, timeZone.trim());
    } catch (error) {
        if (error instanceof RangeError) {
            return res.status(400).json({ message: 'Enter a valid time zone' });
        }
        throw error;
    }

    const dateRange = { $gte: salesPeriod.start, $lt: salesPeriod.end };
    const previousSalesPeriod = createSalesPeriod(
        period,
        salesPeriod.timeZone,
        new Date(salesPeriod.start.getTime() - 1)
    );
    const previousDateRange = { $gte: previousSalesPeriod.start, $lt: previousSalesPeriod.end };
    const activeOrders = { status: { $ne: 'cancelled' }, createdAt: dateRange };
    const summaryPipeline = (range) => [
        { $match: { status: { $ne: 'cancelled' }, createdAt: range } },
        { $set: { unitsSold: { $sum: '$items.quantity' } } },
        {
            $group: {
                _id: null,
                sales: { $sum: '$subtotal' },
                orders: { $sum: 1 },
                unitsSold: { $sum: '$unitsSold' },
                paidOrders: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0] } },
                pendingPayments: { $sum: { $cond: [{ $eq: ['$paymentStatus', 'pending'] }, 1, 0] } }
            }
        }
    ];
    const [summaryRows, previousSummaryRows, cancelledOrders, categories, products, timelineRows] = await Promise.all([
        Order.aggregate(summaryPipeline(dateRange)),
        Order.aggregate(summaryPipeline(previousDateRange)),
        Order.countDocuments({ status: 'cancelled', createdAt: dateRange }),
        Order.aggregate([
            { $match: activeOrders },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: Product.collection.name,
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            {
                $set: {
                    category: {
                        $ifNull: [
                            '$items.category',
                            { $ifNull: [{ $arrayElemAt: ['$product.category', 0] }, 'Uncategorized'] }
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: '$category',
                    sales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
                    units: { $sum: '$items.quantity' },
                    orderIds: { $addToSet: '$_id' }
                }
            },
            {
                $project: {
                    _id: 0,
                    category: '$_id',
                    sales: 1,
                    units: 1,
                    orders: { $size: '$orderIds' }
                }
            },
            { $sort: { sales: -1 } }
        ]),
        Order.aggregate([
            { $match: activeOrders },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: Product.collection.name,
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            {
                $set: {
                    category: {
                        $ifNull: [
                            '$items.category',
                            { $ifNull: [{ $arrayElemAt: ['$product.category', 0] }, 'Uncategorized'] }
                        ]
                    }
                }
            },
            {
                $group: {
                    _id: {
                        product: '$items.product',
                        name: '$items.name',
                        category: '$category'
                    },
                    sales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
                    units: { $sum: '$items.quantity' },
                    orderIds: { $addToSet: '$_id' }
                }
            },
            {
                $project: {
                    _id: 0,
                    productId: '$_id.product',
                    name: '$_id.name',
                    category: '$_id.category',
                    sales: 1,
                    units: 1,
                    orders: { $size: '$orderIds' }
                }
            },
            { $sort: { sales: -1 } },
            { $limit: 20 }
        ]),
        Order.aggregate([
            { $match: activeOrders },
            {
                $group: {
                    _id: {
                        $dateTrunc: {
                            date: '$createdAt',
                            unit: salesPeriod.groupUnit,
                            timezone: salesPeriod.timeZone
                        }
                    },
                    sales: { $sum: '$subtotal' },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ])
    ]);

    const summary = summaryRows[0] || { sales: 0, orders: 0, unitsSold: 0, paidOrders: 0, pendingPayments: 0 };
    const previousSummary = previousSummaryRows[0] || { sales: 0, orders: 0, unitsSold: 0 };
    const compareWithPreviousPeriod = (current, previous) => ({
        previous,
        changePercent: previous ? ((current - previous) / previous) * 100 : null
    });
    const timelineByKey = new Map(timelineRows.map((row) => [new Date(row._id).toISOString(), row]));
    const timeline = salesPeriod.buckets.map((bucket) => {
        const recorded = timelineByKey.get(bucket.key);
        return {
            key: bucket.key,
            label: bucket.label,
            sales: recorded?.sales || 0,
            orders: recorded?.orders || 0
        };
    });

    res.status(200).json({
        period: salesPeriod.period,
        timeZone: salesPeriod.timeZone,
        periodStart: salesPeriod.start.toISOString(),
        periodEnd: salesPeriod.end.toISOString(),
        summary: {
            sales: summary.sales,
            orders: summary.orders,
            averageOrderValue: summary.orders ? summary.sales / summary.orders : 0,
            unitsSold: summary.unitsSold,
            paidOrders: summary.paidOrders,
            pendingPayments: summary.pendingPayments,
            cancelledOrders
        },
        comparisons: {
            sales: compareWithPreviousPeriod(summary.sales, previousSummary.sales),
            orders: compareWithPreviousPeriod(summary.orders, previousSummary.orders),
            averageOrderValue: compareWithPreviousPeriod(
                summary.orders ? summary.sales / summary.orders : 0,
                previousSummary.orders ? previousSummary.sales / previousSummary.orders : 0
            ),
            unitsSold: compareWithPreviousPeriod(summary.unitsSold, previousSummary.unitsSold)
        },
        categories,
        products,
        timeline
    });
};
