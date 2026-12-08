import Order from "../models/Order.js";
import Food from "../models/Food.js";
import Restaurant from "../models/Restaurant.js";
import User from "../models/User.js";

const BUSINESS_TIMEZONE = "Asia/Kolkata";

const ACTIVE_STATUSES = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
];

const ALL_ORDER_STATUSES = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export const parseDateBoundary = (value, endOfDay = false) => {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;

  const isoSuffix = endOfDay ? "T23:59:59.999+05:30" : "T00:00:00.000+05:30";
  const parsed = new Date(`${trimmed}${isoSuffix}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const buildDateRangeFilter = (startDateStr, endDateStr) => {
  const start = parseDateBoundary(startDateStr, false);
  const end = parseDateBoundary(endDateStr, true);

  if (!start && !end) return null;

  const filter = {};
  if (start) filter.$gte = start;
  if (end) filter.$lte = end;
  return filter;
};

export const calculateTrend = (current, previous) => {
  const curr = Number(current) || 0;
  const prev = Number(previous) || 0;

  if (prev === 0) {
    if (curr === 0) {
      return { percent: 0, direction: "neutral", hasBaseline: false };
    }
    return { percent: null, direction: "up", hasBaseline: false };
  }

  const percent = Number((((curr - prev) / prev) * 100).toFixed(1));
  const direction = percent > 0 ? "up" : percent < 0 ? "down" : "neutral";
  return { percent, direction, hasBaseline: true };
};

const formatDateInTz = (date, options) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIMEZONE,
    ...options,
  }).format(date);

const getDailyKey = (date) => formatDateInTz(date);

const getMonthKey = (date) => {
  const y = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIMEZONE,
    year: "numeric",
  }).format(date);
  const m = new Intl.DateTimeFormat("en-CA", {
    timeZone: BUSINESS_TIMEZONE,
    month: "2-digit",
  }).format(date);
  return `${y}-${m}`;
};

const formatDisplayLabel = (key, period) => {
  if (period === "daily") {
    const dt = new Date(`${key}T00:00:00+05:30`);
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: BUSINESS_TIMEZONE,
      day: "numeric",
      month: "short",
    }).format(dt);
  }
  if (period === "monthly") {
    const dt = new Date(`${key}-01T00:00:00+05:30`);
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: BUSINESS_TIMEZONE,
      month: "short",
      year: "2-digit",
    }).format(dt);
  }
  if (period === "weekly") {
    const dt = new Date(`${key}T00:00:00+05:30`);
    if (!Number.isNaN(dt.getTime())) {
      return `Wk ${new Intl.DateTimeFormat("en-IN", {
        timeZone: BUSINESS_TIMEZONE,
        day: "numeric",
        month: "short",
      }).format(dt)}`;
    }
  }
  return key;
};

const buildContinuousBuckets = (period, startDate, endDate) => {
  const buckets = [];
  const cursor = new Date(startDate.getTime());

  if (period === "daily") {
    const endKey = getDailyKey(endDate);
    let safety = 0;
    while (safety < 370) {
      const key = getDailyKey(cursor);
      buckets.push({ key, label: formatDisplayLabel(key, "daily") });
      if (key >= endKey) break;
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      safety += 1;
    }
    return buckets;
  }

  if (period === "weekly") {
    const endKey = getDailyKey(endDate);
    let safety = 0;
    while (safety < 105) {
      const key = getDailyKey(cursor);
      if (key > endKey) break;
      buckets.push({ key, label: formatDisplayLabel(key, "weekly") });
      cursor.setUTCDate(cursor.getUTCDate() + 7);
      safety += 1;
    }
    return buckets;
  }

  if (period === "monthly") {
    const endKey = getMonthKey(endDate);
    let safety = 0;
    while (safety < 60) {
      const key = getMonthKey(cursor);
      buckets.push({ key, label: formatDisplayLabel(key, "monthly") });
      if (key >= endKey) break;
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
      safety += 1;
    }
    return buckets;
  }

  return buckets;
};

const resolvePeriodWindow = (period, startDateStr, endDateStr) => {
  const customStart = parseDateBoundary(startDateStr, false);
  const customEnd = parseDateBoundary(endDateStr, true);

  const now = new Date();
  const end = customEnd || now;

  if (customStart) {
    return { start: customStart, end };
  }

  if (period === "daily") {
    const start = new Date(end.getTime());
    start.setUTCDate(start.getUTCDate() - 13);
    const startKey = getDailyKey(start);
    return {
      start: parseDateBoundary(startKey, false) || start,
      end,
    };
  }

  if (period === "weekly") {
    const start = new Date(end.getTime());
    start.setUTCDate(start.getUTCDate() - 7 * 7);
    // Align to Monday in IST
    const day = new Date(`${getDailyKey(start)}T00:00:00+05:30`).getUTCDay();
    const diffToMonday = (day + 6) % 7;
    start.setUTCDate(start.getUTCDate() - diffToMonday);
    const startKey = getDailyKey(start);
    return {
      start: parseDateBoundary(startKey, false) || start,
      end,
    };
  }

  if (period === "monthly") {
    const yearMonth = getMonthKey(end);
    const [yearStr, monthStr] = yearMonth.split("-");
    const targetMonth = Number(monthStr) - 1 - 11;
    const d = new Date(Date.UTC(Number(yearStr), targetMonth, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
      2,
      "0"
    )}-01`;
    return {
      start: parseDateBoundary(key, false) || d,
      end,
    };
  }

  // yearly: last 5 years
  const endYear = Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: BUSINESS_TIMEZONE,
      year: "numeric",
    }).format(end)
  );
  const startKey = `${endYear - 4}-01-01`;
  return {
    start: parseDateBoundary(startKey, false),
    end,
  };
};

// GET /api/admin/dashboard/stats
export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const currentStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const previousStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const [
      orderSummary,
      periodOrders,
      totalRestaurants,
      activeRestaurants,
      totalFoodItems,
      availableFoodItems,
      totalCustomers,
      currentCustomers,
      previousCustomers,
      totalDiscountedFoodItems,
      activeDiscounts,
      expiredDiscounts,
      discountOrderSummary,
    ] = await Promise.all([
      Order.aggregate([
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            pendingOrders: {
              $sum: { $cond: [{ $eq: ["$orderStatus", "Placed"] }, 1, 0] },
            },
            activeOrders: {
              $sum: {
                $cond: [{ $in: ["$orderStatus", ACTIVE_STATUSES] }, 1, 0],
              },
            },
            deliveredOrders: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "Delivered"] }, 1, 0],
              },
            },
            cancelledOrders: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "Cancelled"] }, 1, 0],
              },
            },
            totalRevenue: {
              $sum: {
                $cond: [
                  { $eq: ["$orderStatus", "Delivered"] },
                  { $ifNull: ["$totalAmount", 0] },
                  0,
                ],
              },
            },
          },
        },
      ]),
      Order.aggregate([
        { $match: { createdAt: { $gte: previousStart } } },
        {
          $project: {
            bucket: {
              $cond: [
                { $gte: ["$createdAt", currentStart] },
                "current",
                "previous",
              ],
            },
            orderStatus: 1,
            totalAmount: { $ifNull: ["$totalAmount", 0] },
          },
        },
        {
          $group: {
            _id: "$bucket",
            orders: { $sum: 1 },
            delivered: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "Delivered"] }, 1, 0],
              },
            },
            cancelled: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "Cancelled"] }, 1, 0],
              },
            },
            revenue: {
              $sum: {
                $cond: [
                  { $eq: ["$orderStatus", "Delivered"] },
                  "$totalAmount",
                  0,
                ],
              },
            },
          },
        },
      ]),
      Restaurant.countDocuments(),
      Restaurant.countDocuments({ isActive: true }),
      Food.countDocuments(),
      Food.countDocuments({ isAvailable: true }),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({
        role: "customer",
        createdAt: { $gte: currentStart },
      }),
      User.countDocuments({
        role: "customer",
        createdAt: { $gte: previousStart, $lt: currentStart },
      }),
      Food.countDocuments({ "discount.value": { $gt: 0 } }),
      Food.countDocuments({
        "discount.value": { $gt: 0 },
        "discount.isActive": true,
        $and: [
          {
            $or: [
              { "discount.startDate": null },
              { "discount.startDate": { $exists: false } },
              { "discount.startDate": { $lte: now } },
            ],
          },
          {
            $or: [
              { "discount.endDate": null },
              { "discount.endDate": { $exists: false } },
              { "discount.endDate": { $gte: now } },
            ],
          },
        ],
      }),
      Food.countDocuments({
        "discount.value": { $gt: 0 },
        "discount.endDate": { $lt: now },
      }),
      Order.aggregate([
        { $match: { orderStatus: { $ne: "Cancelled" } } },
        { $unwind: "$items" },
        { $match: { "items.discount.amount": { $gt: 0 } } },
        {
          $group: {
            _id: null,
            totalDiscountGiven: {
              $sum: {
                $multiply: [
                  "$items.discount.amount",
                  "$items.quantity",
                ],
              },
            },
            orderIds: { $addToSet: "$_id" },
          },
        },
        {
          $project: {
            _id: 0,
            totalDiscountGiven: 1,
            discountedOrders: { $size: "$orderIds" },
          },
        },
      ]),
    ]);

    const summary = orderSummary[0] || {
      totalOrders: 0,
      pendingOrders: 0,
      activeOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      totalRevenue: 0,
    };

    const currentPeriod = periodOrders.find((p) => p._id === "current") || {
      orders: 0,
      delivered: 0,
      cancelled: 0,
      revenue: 0,
    };
    const previousPeriod = periodOrders.find((p) => p._id === "previous") || {
      orders: 0,
      delivered: 0,
      cancelled: 0,
      revenue: 0,
    };

    const averageOrderValue =
      summary.deliveredOrders > 0
        ? Math.round(summary.totalRevenue / summary.deliveredOrders)
        : 0;
    const currentAov =
      currentPeriod.delivered > 0
        ? currentPeriod.revenue / currentPeriod.delivered
        : 0;
    const previousAov =
      previousPeriod.delivered > 0
        ? previousPeriod.revenue / previousPeriod.delivered
        : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalOrders: summary.totalOrders,
        totalRevenue: summary.totalRevenue,
        totalRestaurants,
        activeRestaurants,
        totalFoodItems,
        availableFoodItems,
        totalCustomers,
        pendingOrders: summary.pendingOrders,
        deliveredOrders: summary.deliveredOrders,
        cancelledOrders: summary.cancelledOrders,
        activeOrders: summary.activeOrders,
        averageOrderValue,
        totalDiscountedFoodItems,
        activeDiscounts,
        expiredDiscounts,
        totalDiscountGiven:
          discountOrderSummary[0]?.totalDiscountGiven || 0,
        discountedOrders: discountOrderSummary[0]?.discountedOrders || 0,
      },
      trends: {
        comparisonWindowDays: 30,
        totalOrders: calculateTrend(currentPeriod.orders, previousPeriod.orders),
        totalRevenue: calculateTrend(
          currentPeriod.revenue,
          previousPeriod.revenue
        ),
        deliveredOrders: calculateTrend(
          currentPeriod.delivered,
          previousPeriod.delivered
        ),
        cancelledOrders: calculateTrend(
          currentPeriod.cancelled,
          previousPeriod.cancelled
        ),
        totalCustomers: calculateTrend(currentCustomers, previousCustomers),
        averageOrderValue: calculateTrend(currentAov, previousAov),
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics.",
    });
  }
};

// GET /api/admin/dashboard/revenue
export const getRevenueAnalytics = async (req, res) => {
  try {
    const allowedPeriods = ["daily", "weekly", "monthly", "yearly"];
    const period = allowedPeriods.includes(req.query.period)
      ? req.query.period
      : "monthly";

    const { start, end } = resolvePeriodWindow(
      period,
      req.query.startDate,
      req.query.endDate
    );

    const groupExpression =
      period === "daily"
        ? {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: BUSINESS_TIMEZONE,
            },
          }
        : period === "weekly"
          ? {
              $dateToString: {
                format: "%Y-%m-%d",
                date: {
                  $dateTrunc: {
                    date: "$createdAt",
                    unit: "week",
                    startOfWeek: "monday",
                    timezone: BUSINESS_TIMEZONE,
                  },
                },
                timezone: BUSINESS_TIMEZONE,
              },
            }
          : period === "monthly"
            ? {
                $dateToString: {
                  format: "%Y-%m",
                  date: "$createdAt",
                  timezone: BUSINESS_TIMEZONE,
                },
              }
            : {
                $dateToString: {
                  format: "%Y",
                  date: "$createdAt",
                  timezone: BUSINESS_TIMEZONE,
                },
              };

    const windowDurationMs = Math.max(end.getTime() - start.getTime(), 1);
    const prevStart = new Date(start.getTime() - windowDurationMs);
    const prevEnd = new Date(start.getTime() - 1);

    const [rows, previousSummary] = await Promise.all([
      Order.aggregate([
        {
          $match: {
            orderStatus: "Delivered",
            createdAt: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: groupExpression,
            revenue: { $sum: { $ifNull: ["$totalAmount", 0] } },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        {
          $match: {
            orderStatus: "Delivered",
            createdAt: { $gte: prevStart, $lte: prevEnd },
          },
        },
        {
          $group: {
            _id: null,
            revenue: { $sum: { $ifNull: ["$totalAmount", 0] } },
          },
        },
      ]),
    ]);

    const rowMap = new Map(rows.map((r) => [r._id, r]));
    let data = [];

    if (period === "yearly") {
      const startYear = Number(
        new Intl.DateTimeFormat("en-CA", {
          timeZone: BUSINESS_TIMEZONE,
          year: "numeric",
        }).format(start)
      );
      const endYear = Number(
        new Intl.DateTimeFormat("en-CA", {
          timeZone: BUSINESS_TIMEZONE,
          year: "numeric",
        }).format(end)
      );
      for (let year = startYear; year <= endYear; year += 1) {
        const key = String(year);
        const match = rowMap.get(key);
        data.push({
          key,
          label: key,
          revenue: match?.revenue || 0,
          orders: match?.orders || 0,
        });
      }
    } else {
      const buckets = buildContinuousBuckets(period, start, end);
      const bucketKeys = new Set(buckets.map((b) => b.key));
      data = buckets.map((bucket) => {
        const match = rowMap.get(bucket.key);
        return {
          key: bucket.key,
          label: bucket.label,
          revenue: match?.revenue || 0,
          orders: match?.orders || 0,
        };
      });

      // Ensure any DB bucket outside aligned boundaries is not dropped
      rows.forEach((row) => {
        if (!bucketKeys.has(row._id)) {
          data.push({
            key: row._id,
            label: formatDisplayLabel(row._id, period),
            revenue: row.revenue || 0,
            orders: row.orders || 0,
          });
        }
      });
      data.sort((a, b) => a.key.localeCompare(b.key));
    }

    const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
    const previousRevenue = previousSummary[0]?.revenue || 0;

    return res.status(200).json({
      success: true,
      period,
      range: { start, end },
      totalRevenue,
      previousRevenue,
      trend: calculateTrend(totalRevenue, previousRevenue),
      data,
    });
  } catch (error) {
    console.error("Revenue Analytics Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load revenue analytics.",
    });
  }
};

// GET /api/admin/dashboard/orders
export const getOrderAnalytics = async (req, res) => {
  try {
    const allowedPeriods = ["daily", "weekly", "monthly"];
    const period = allowedPeriods.includes(req.query.period)
      ? req.query.period
      : "weekly";

    const { start, end } = resolvePeriodWindow(
      period,
      req.query.startDate,
      req.query.endDate
    );

    const groupExpression =
      period === "daily"
        ? {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: BUSINESS_TIMEZONE,
            },
          }
        : period === "weekly"
          ? {
              $dateToString: {
                format: "%Y-%m-%d",
                date: {
                  $dateTrunc: {
                    date: "$createdAt",
                    unit: "week",
                    startOfWeek: "monday",
                    timezone: BUSINESS_TIMEZONE,
                  },
                },
                timezone: BUSINESS_TIMEZONE,
              },
            }
          : {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: BUSINESS_TIMEZONE,
              },
            };

    const rows = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: groupExpression,
          totalOrders: { $sum: 1 },
          deliveredOrders: {
            $sum: {
              $cond: [{ $eq: ["$orderStatus", "Delivered"] }, 1, 0],
            },
          },
          pendingOrders: {
            $sum: {
              $cond: [{ $eq: ["$orderStatus", "Placed"] }, 1, 0],
            },
          },
          activeOrders: {
            $sum: {
              $cond: [{ $in: ["$orderStatus", ACTIVE_STATUSES] }, 1, 0],
            },
          },
          cancelledOrders: {
            $sum: {
              $cond: [{ $eq: ["$orderStatus", "Cancelled"] }, 1, 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const rowMap = new Map(rows.map((r) => [r._id, r]));
    const buckets = buildContinuousBuckets(period, start, end);
    const bucketKeys = new Set(buckets.map((b) => b.key));

    const data = buckets.map((bucket) => {
      const match = rowMap.get(bucket.key);
      return {
        key: bucket.key,
        label: bucket.label,
        totalOrders: match?.totalOrders || 0,
        deliveredOrders: match?.deliveredOrders || 0,
        pendingOrders: match?.pendingOrders || 0,
        activeOrders: match?.activeOrders || 0,
        cancelledOrders: match?.cancelledOrders || 0,
      };
    });

    rows.forEach((row) => {
      if (!bucketKeys.has(row._id)) {
        data.push({
          key: row._id,
          label: formatDisplayLabel(row._id, period),
          totalOrders: row.totalOrders || 0,
          deliveredOrders: row.deliveredOrders || 0,
          pendingOrders: row.pendingOrders || 0,
          activeOrders: row.activeOrders || 0,
          cancelledOrders: row.cancelledOrders || 0,
        });
      }
    });
    data.sort((a, b) => a.key.localeCompare(b.key));

    return res.status(200).json({
      success: true,
      period,
      range: { start, end },
      data,
    });
  } catch (error) {
    console.error("Order Analytics Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load order analytics.",
    });
  }
};

// GET /api/admin/dashboard/order-status
export const getOrderStatusDistribution = async (req, res) => {
  try {
    const dateFilter = buildDateRangeFilter(
      req.query.startDate,
      req.query.endDate
    );
    const matchStage = dateFilter ? [{ $match: { createdAt: dateFilter } }] : [];

    const rows = await Order.aggregate([
      ...matchStage,
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(rows.map((r) => [r._id, r.count]));
    const totalOrders = rows.reduce((sum, r) => sum + r.count, 0);

    const distribution = ALL_ORDER_STATUSES.map((status) => {
      const count = countMap.get(status) || 0;
      const percentage =
        totalOrders > 0 ? Number(((count / totalOrders) * 100).toFixed(1)) : 0;
      return {
        status,
        count,
        percentage,
      };
    });

    return res.status(200).json({
      success: true,
      totalOrders,
      distribution,
    });
  } catch (error) {
    console.error("Order Status Distribution Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load order status distribution.",
    });
  }
};

// GET /api/admin/dashboard/top-foods
export const getTopSellingFoods = async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 25);
    const dateFilter = buildDateRangeFilter(
      req.query.startDate,
      req.query.endDate
    );

    const matchQuery = {
      orderStatus: { $ne: "Cancelled" },
      ...(dateFilter ? { createdAt: dateFilter } : {}),
    };

    const topFoods = await Order.aggregate([
      { $match: matchQuery },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.foodId",
          fallbackName: { $first: "$items.name" },
          fallbackImage: { $first: "$items.image" },
          fallbackRestaurant: {
            $first: { $arrayElemAt: ["$tracking.restaurantStops.name", 0] },
          },
          totalQuantitySold: { $sum: "$items.quantity" },
          totalRevenue: {
            $sum: {
              $cond: [
                { $eq: ["$orderStatus", "Delivered"] },
                { $multiply: ["$items.price", "$items.quantity"] },
                0,
              ],
            },
          },
          orderCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "foods",
          localField: "_id",
          foreignField: "_id",
          as: "foodDoc",
        },
      },
      {
        $unwind: {
          path: "$foodDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "restaurants",
          localField: "foodDoc.restaurantId",
          foreignField: "_id",
          as: "restaurantDoc",
        },
      },
      {
        $unwind: {
          path: "$restaurantDoc",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          foodId: "$_id",
          name: { $ifNull: ["$foodDoc.name", "$fallbackName"] },
          image: {
            $cond: [
              { $gt: [{ $strLenCP: { $ifNull: ["$foodDoc.image", ""] } }, 0] },
              "$foodDoc.image",
              { $ifNull: ["$fallbackImage", ""] },
            ],
          },
          category: { $ifNull: ["$foodDoc.category", "General"] },
          restaurantName: {
            $ifNull: [
              "$restaurantDoc.name",
              { $ifNull: ["$fallbackRestaurant", "Unavailable Restaurant"] },
            ],
          },
          totalQuantitySold: 1,
          totalRevenue: 1,
          orderCount: 1,
        },
      },
      { $sort: { totalQuantitySold: -1, totalRevenue: -1 } },
      { $limit: limit },
    ]);

    const ranked = topFoods.map((item, index) => ({
      rank: index + 1,
      ...item,
    }));

    return res.status(200).json({
      success: true,
      foods: ranked,
    });
  } catch (error) {
    console.error("Top Selling Foods Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load top-selling food items.",
    });
  }
};

// GET /api/admin/dashboard/restaurant-performance
export const getRestaurantPerformance = async (req, res) => {
  try {
    const dateFilter = buildDateRangeFilter(
      req.query.startDate,
      req.query.endDate
    );

    const matchQuery = {
      orderStatus: { $ne: "Cancelled" },
      ...(dateFilter ? { createdAt: dateFilter } : {}),
    };

    const [restaurants, orderStats] = await Promise.all([
      Restaurant.find()
        .select("name image isActive cuisine location rating")
        .lean(),
      Order.aggregate([
        { $match: matchQuery },
        { $unwind: "$items" },
        {
          $lookup: {
            from: "foods",
            localField: "items.foodId",
            foreignField: "_id",
            as: "foodDoc",
          },
        },
        {
          $unwind: {
            path: "$foodDoc",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $addFields: {
            resolvedRestaurantId: {
              $ifNull: [
                "$foodDoc.restaurantId",
                {
                  $arrayElemAt: [
                    "$tracking.restaurantStops.restaurantId",
                    0,
                  ],
                },
              ],
            },
            itemRevenue: {
              $cond: [
                { $eq: ["$orderStatus", "Delivered"] },
                { $multiply: ["$items.price", "$items.quantity"] },
                0,
              ],
            },
            isDeliveredOrder: {
              $cond: [{ $eq: ["$orderStatus", "Delivered"] }, 1, 0],
            },
          },
        },
        { $match: { resolvedRestaurantId: { $ne: null } } },
        {
          $group: {
            _id: {
              restaurantId: "$resolvedRestaurantId",
              orderId: "$_id",
            },
            orderRevenue: { $sum: "$itemRevenue" },
            isDelivered: { $max: "$isDeliveredOrder" },
          },
        },
        {
          $group: {
            _id: "$_id.restaurantId",
            totalOrders: { $sum: 1 },
            deliveredOrders: { $sum: "$isDelivered" },
            revenue: { $sum: "$orderRevenue" },
          },
        },
      ]),
    ]);

    const statsMap = new Map(
      orderStats.map((stat) => [String(stat._id), stat])
    );

    const performance = restaurants
      .map((restaurant) => {
        const stat = statsMap.get(String(restaurant._id));
        const totalOrders = stat?.totalOrders || 0;
        const deliveredOrders = stat?.deliveredOrders || 0;
        const revenue = stat?.revenue || 0;
        const averageOrderValue =
          deliveredOrders > 0 ? Math.round(revenue / deliveredOrders) : 0;

        return {
          restaurantId: restaurant._id,
          name: restaurant.name,
          image: restaurant.image || "",
          cuisine: restaurant.cuisine || "",
          location: restaurant.location || "",
          rating: restaurant.rating || 0,
          isActive: Boolean(restaurant.isActive),
          totalOrders,
          deliveredOrders,
          revenue,
          averageOrderValue,
        };
      })
      .sort((a, b) => b.revenue - a.revenue || b.totalOrders - a.totalOrders);

    return res.status(200).json({
      success: true,
      restaurants: performance,
    });
  } catch (error) {
    console.error("Restaurant Performance Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load restaurant performance.",
    });
  }
};

// GET /api/admin/dashboard/recent-activity
export const getRecentActivity = async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 30);

    const [recentOrders, recentRestaurants, recentFoods] = await Promise.all([
      Order.find()
        .sort({ updatedAt: -1 })
        .limit(limit)
        .select("customer.name totalAmount orderStatus createdAt updatedAt")
        .lean(),
      Restaurant.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name location isActive createdAt")
        .lean(),
      Food.find()
        .sort({ updatedAt: -1 })
        .limit(8)
        .select("name category price isAvailable createdAt updatedAt")
        .lean(),
    ]);

    const events = [];

    recentOrders.forEach((order) => {
      const shortId = String(order._id).slice(-8).toUpperCase();
      const customerName = order.customer?.name || "Customer";
      const amount = Number(order.totalAmount || 0).toLocaleString("en-IN");

      if (order.orderStatus === "Delivered") {
        events.push({
          id: `order-delivered-${order._id}`,
          type: "order_delivered",
          title: `Order #${shortId} delivered`,
          description: `${customerName} · ₹${amount}`,
          timestamp: order.updatedAt || order.createdAt,
          status: "Delivered",
        });
      } else if (order.orderStatus === "Cancelled") {
        events.push({
          id: `order-cancelled-${order._id}`,
          type: "order_cancelled",
          title: `Order #${shortId} cancelled`,
          description: `${customerName} · ₹${amount}`,
          timestamp: order.updatedAt || order.createdAt,
          status: "Cancelled",
        });
      } else {
        events.push({
          id: `order-placed-${order._id}`,
          type: "order_placed",
          title:
            order.orderStatus === "Placed"
              ? `New order #${shortId} placed`
              : `Order #${shortId} · ${order.orderStatus}`,
          description: `${customerName} · ₹${amount}`,
          timestamp: order.updatedAt || order.createdAt,
          status: order.orderStatus,
        });
      }
    });

    recentRestaurants.forEach((restaurant) => {
      events.push({
        id: `restaurant-added-${restaurant._id}`,
        type: "restaurant_added",
        title: `Restaurant added: ${restaurant.name}`,
        description: restaurant.location || "Active listing",
        timestamp: restaurant.createdAt,
        status: restaurant.isActive ? "Active" : "Inactive",
      });
    });

    recentFoods.forEach((food) => {
      const createdMs = food.createdAt ? new Date(food.createdAt).getTime() : 0;
      const updatedMs = food.updatedAt ? new Date(food.updatedAt).getTime() : 0;
      const isUpdated = updatedMs - createdMs > 5000;

      events.push({
        id: `food-${isUpdated ? "updated" : "added"}-${food._id}`,
        type: isUpdated ? "food_updated" : "food_added",
        title: isUpdated
          ? `Food item updated: ${food.name}`
          : `New food item added: ${food.name}`,
        description: `${food.category} · ₹${food.price}`,
        timestamp: food.updatedAt || food.createdAt,
        status: food.isAvailable ? "Available" : "Unavailable",
      });
    });

    events.sort(
      (a, b) =>
        new Date(b.timestamp || 0).getTime() -
        new Date(a.timestamp || 0).getTime()
    );

    return res.status(200).json({
      success: true,
      activities: events.slice(0, limit),
    });
  } catch (error) {
    console.error("Recent Activity Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load recent activity.",
    });
  }
};

// GET /api/admin/dashboard/customer-stats
export const getCustomerAnalytics = async (req, res) => {
  try {
    const dateFilter = buildDateRangeFilter(
      req.query.startDate,
      req.query.endDate
    );

    const orderMatch = dateFilter ? { createdAt: dateFilter } : {};
    const userMatch = {
      role: "customer",
      ...(dateFilter ? { createdAt: dateFilter } : {}),
    };

    const [
      totalRegisteredCustomers,
      newCustomersInRange,
      orderBreakdown,
      topCustomers,
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments(userMatch),
      Order.aggregate([
        { $match: orderMatch },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            registeredOrders: {
              $sum: { $cond: [{ $ne: ["$userId", null] }, 1, 0] },
            },
            guestOrders: {
              $sum: { $cond: [{ $eq: ["$userId", null] }, 1, 0] },
            },
            deliveredOrders: {
              $sum: { $cond: [{ $eq: ["$orderStatus", "Delivered"] }, 1, 0] },
            },
            deliveredRevenue: {
              $sum: {
                $cond: [
                  { $eq: ["$orderStatus", "Delivered"] },
                  { $ifNull: ["$totalAmount", 0] },
                  0,
                ],
              },
            },
          },
        },
      ]),
      Order.aggregate([
        {
          $match: {
            ...orderMatch,
            orderStatus: { $ne: "Cancelled" },
          },
        },
        {
          $group: {
            _id: {
              $ifNull: [
                { $toString: "$userId" },
                { $concat: ["guest:", { $ifNull: ["$customer.phone", "unknown"] }] },
              ],
            },
            userId: { $first: "$userId" },
            name: { $first: "$customer.name" },
            phone: { $first: "$customer.phone" },
            totalOrders: { $sum: 1 },
            deliveredOrders: {
              $sum: { $cond: [{ $eq: ["$orderStatus", "Delivered"] }, 1, 0] },
            },
            totalSpent: {
              $sum: {
                $cond: [
                  { $eq: ["$orderStatus", "Delivered"] },
                  { $ifNull: ["$totalAmount", 0] },
                  0,
                ],
              },
            },
            lastOrderAt: { $max: "$createdAt" },
          },
        },
        { $sort: { totalSpent: -1, totalOrders: -1 } },
        { $limit: 20 },
      ]),
    ]);

    const summary = orderBreakdown[0] || {
      totalOrders: 0,
      registeredOrders: 0,
      guestOrders: 0,
      deliveredOrders: 0,
      deliveredRevenue: 0,
    };

    const repeatCustomersCount = topCustomers.filter(
      (c) => c.totalOrders > 1
    ).length;

    return res.status(200).json({
      success: true,
      summary: {
        totalRegisteredCustomers,
        newCustomersInRange,
        totalOrders: summary.totalOrders,
        registeredOrders: summary.registeredOrders,
        guestOrders: summary.guestOrders,
        deliveredOrders: summary.deliveredOrders,
        deliveredRevenue: summary.deliveredRevenue,
        uniqueOrderingCustomers: topCustomers.length,
        repeatCustomersCount,
      },
      topCustomers,
    });
  } catch (error) {
    console.error("Customer Analytics Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load customer order statistics.",
    });
  }
};
