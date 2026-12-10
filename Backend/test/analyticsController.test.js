const test = require('node:test');
const assert = require('node:assert/strict');
const Order = require('../modules/order');
const { getSalesAnalytics } = require('../controllers/orderController');

const createResponse = () => ({
    statusCode: 200,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    }
});

test('returns analytics scoped to the requested reporting period', async () => {
    const originalAggregate = Order.aggregate;
    const originalCountDocuments = Order.countDocuments;
    const pipelines = [];
    let aggregateIndex = 0;
    const aggregateResults = [
        [{ sales: 1200, orders: 1, unitsSold: 2, paidOrders: 1, pendingPayments: 0 }],
        [{ sales: 600, orders: 1, unitsSold: 1 }],
        [{ category: 'Fashion', sales: 1200, units: 2, orders: 1 }],
        [{ productId: 'product-1', name: 'Jacket', category: 'Fashion', sales: 1200, units: 2, orders: 1 }],
        []
    ];

    try {
        Order.aggregate = async (pipeline) => {
            pipelines.push(pipeline);
            return aggregateResults[aggregateIndex++];
        };
        Order.countDocuments = async () => 1;
        const response = createResponse();
        await getSalesAnalytics({
            query: { period: 'day', timeZone: 'Asia/Kolkata' }
        }, response);

        assert.equal(response.statusCode, 200);
        assert.equal(response.body.period, 'day');
        assert.equal(response.body.timeZone, 'Asia/Kolkata');
        assert.equal(response.body.summary.sales, 1200);
        assert.equal(response.body.summary.unitsSold, 2);
        assert.equal(response.body.comparisons.sales.previous, 600);
        assert.equal(response.body.comparisons.sales.changePercent, 100);
        assert.equal(response.body.comparisons.unitsSold.changePercent, 100);
        assert.equal(response.body.timeline.length, 24);
        assert.equal(pipelines[0][0].$match.createdAt.$gte.toISOString(), response.body.periodStart);
        assert.equal(pipelines[0][0].$match.createdAt.$lt.toISOString(), response.body.periodEnd);
        assert.equal(pipelines[1][0].$match.createdAt.$lt.toISOString(), response.body.periodStart);
        assert.equal(pipelines[4][1].$group._id.$dateTrunc.unit, 'hour');
        assert.equal(pipelines[4][1].$group._id.$dateTrunc.timezone, 'Asia/Kolkata');
    } finally {
        Order.aggregate = originalAggregate;
        Order.countDocuments = originalCountDocuments;
    }
});

test('rejects unsupported analytics periods', async () => {
    const response = createResponse();
    await getSalesAnalytics({ query: { period: 'week' } }, response);

    assert.equal(response.statusCode, 400);
    assert.match(response.body.message, /day, month, or year/);
});

test('returns no percentage when the previous period has no activity', async () => {
    const originalAggregate = Order.aggregate;
    const originalCountDocuments = Order.countDocuments;
    const aggregateResults = [
        [{ sales: 500, orders: 1, unitsSold: 1, paidOrders: 0, pendingPayments: 1 }],
        [],
        [],
        [],
        []
    ];
    let aggregateIndex = 0;

    try {
        Order.aggregate = async () => aggregateResults[aggregateIndex++];
        Order.countDocuments = async () => 0;
        const response = createResponse();
        await getSalesAnalytics({ query: { period: 'month', timeZone: 'UTC' } }, response);

        assert.equal(response.body.comparisons.sales.previous, 0);
        assert.equal(response.body.comparisons.sales.changePercent, null);
    } finally {
        Order.aggregate = originalAggregate;
        Order.countDocuments = originalCountDocuments;
    }
});
