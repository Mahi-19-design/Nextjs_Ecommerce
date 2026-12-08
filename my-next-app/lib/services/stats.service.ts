import { connectToDatabase } from "@/lib/mongodb";
import { OrderModel } from "@/models/Order";
import { ProductModel } from "@/models/Product";
import { UserModel } from "@/models/User";
import { RevenueEntryModel } from "@/models/RevenueEntry";
import { getRevenueDateRanges } from "@/lib/date-ranges";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntryModel.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result[0]?.total ?? 0;
}

export async function getAdminDashboardStats() {
  await connectToDatabase();
  const ranges = getRevenueDateRanges();

  const [
    statusCountsRaw,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    thisMonthRevenue,
    totalRevenueAgg,
    recentOrdersDocs,
    lowStockProductsDocs,
    totalProducts,
    totalCustomers,
    last7DaysAgg,
  ] = await Promise.all([
    OrderModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenueInRange(ranges.today.start, ranges.today.end),
    sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueInRange(ranges.thisWeek.start, ranges.thisWeek.end),
    sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end),
    sumRevenueInRange(ranges.thisMonth.start, ranges.thisMonth.end),
    RevenueEntryModel.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    OrderModel.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    ProductModel.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    ProductModel.countDocuments({ isActive: true }),
    UserModel.countDocuments({ role: "USER" }),
    RevenueEntryModel.aggregate<{ _id: string; total: number }>([
      { $match: { createdAt: { $gte: ranges.last7DaysStart } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "+05:30",
            },
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const countsByStatus: Record<string, number> = {};
  let totalOrders = 0;
  for (const row of statusCountsRaw) {
    countsByStatus[row._id] = row.count;
    totalOrders += row.count;
  }

  return {
    orders: {
      total: totalOrders,
      pending: countsByStatus["PENDING"] ?? 0,
      inProgress:
        (countsByStatus["CONFIRMED"] ?? 0) + (countsByStatus["SHIPPED"] ?? 0),
      delivered: countsByStatus["DELIVERED"] ?? 0,
      cancelledOrRejected:
        (countsByStatus["CANCELLED"] ?? 0) + (countsByStatus["REJECTED"] ?? 0),
      returnRequested: countsByStatus["RETURN_REQUESTED"] ?? 0,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      thisMonth: thisMonthRevenue,
      total: totalRevenueAgg[0]?.total ?? 0,
      last7Days: last7DaysAgg.map((d) => ({ date: d._id, amount: d.total })),
    },
    counts: {
      totalProducts,
      totalCustomers,
    },
    recentOrders: recentOrdersDocs.map((o) => {
      const userObj = (o.user as unknown as Record<string, unknown> | null) ?? {};
      return {
        _id: String(o._id),
        orderNumber: o.orderNumber,
        customerName: String(userObj.name ?? "Customer"),
        customerEmail: String(userObj.email ?? ""),
        total: o.total,
        status: o.status,
        itemCount: o.items.length,
        createdAt: new Date(o.createdAt).toISOString(),
      };
    }),
    lowStockProducts: lowStockProductsDocs.map((p) => ({
      _id: String(p._id),
      name: p.name,
      stock: p.stock,
      category: p.category,
      price: p.price,
    })),
  };
}
