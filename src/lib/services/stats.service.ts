import { connectToDatabase } from "@/lib/mongodb";
import { Order, type OrderStatus } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { getRevenueDateRanges } from "@/lib/date-ranges";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const res = await RevenueEntry.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return res[0]?.total ?? 0;
}

export async function getAdminDashboardStats() {
  await connectToDatabase();
  const now = new Date();
  const ranges = getRevenueDateRanges(now);

  const [
    statusCountsRaw,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    totalRevenueAgg,
    recentOrders,
    lowStockProducts,
    totalProducts,
    totalUsers,
  ] = await Promise.all([
    Order.aggregate<{ _id: OrderStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenueInRange(ranges.today.start, new Date(now.getTime() + 1)),
    sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueInRange(ranges.thisWeek.start, new Date(now.getTime() + 1)),
    sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end),
    RevenueEntry.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .select("name stock price category")
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
  ]);

  const counts = new Map<OrderStatus, number>(
    statusCountsRaw.map((row) => [row._id, row.count])
  );
  const countOf = (status: OrderStatus) => counts.get(status) ?? 0;
  const totalOrders = statusCountsRaw.reduce((sum, r) => sum + r.count, 0);

  return {
    orders: {
      total: totalOrders,
      pending: countOf("PENDING"),
      inProgress: countOf("CONFIRMED") + countOf("SHIPPED"),
      delivered: countOf("DELIVERED"),
      cancelledOrRejected: countOf("CANCELLED") + countOf("REJECTED"),
      returnRequested: countOf("RETURN_REQUESTED"),
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      total: totalRevenueAgg[0]?.total ?? 0,
    },
    totals: {
      products: totalProducts,
      customers: totalUsers,
    },
    recentOrders: recentOrders.map((o) => {
      const userObj = o.user as unknown as { name?: string; email?: string } | null;
      return {
        id: o._id.toString(),
        orderNumber: o.orderNumber,
        customerName: userObj?.name ?? "Customer",
        customerEmail: userObj?.email ?? "",
        total: o.total,
        status: o.status,
        createdAt: o.createdAt.toISOString(),
      };
    }),
    lowStockProducts: lowStockProducts.map((p) => ({
      id: p._id.toString(),
      name: p.name,
      stock: p.stock,
      price: p.price,
      category: p.category,
    })),
  };
}
