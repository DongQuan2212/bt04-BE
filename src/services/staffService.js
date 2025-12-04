import Payment from "../models/Payment.js";
import moment from "moment";

export const getRevenueByDayService = async () => {
    const today = moment().startOf("day");

    const revenueToday = await Payment.aggregate([
        { $match: { status: "success", paidAt: { $gte: today.toDate() } } },
        { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    return {
        date: today.format("DD/MM/YYYY"),
        revenue: revenueToday[0]?.total || 0,
    };
};


export const getRevenueByWeekService = async () => {
    const startOfWeek = moment().startOf("week"); // Thứ 2
    const endOfWeek = moment().endOf("week");

    const revenueWeek = await Payment.aggregate([
        {
            $match: {
                status: "success",
                paidAt: {
                    $gte: startOfWeek.toDate(),
                    $lte: endOfWeek.toDate(),
                },
            },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    return {
        range: `${startOfWeek.format("DD/MM")} - ${endOfWeek.format("DD/MM")}`,
        revenue: revenueWeek[0]?.total || 0,
    };
};


// ======================
// 3. Revenue by Month
// ======================
export const getRevenueByMonthService = async () => {
    const monthStart = moment().startOf("month");

    const revenueMonth = await Payment.aggregate([
        {
            $match: {
                status: "success",
                paidAt: { $gte: monthStart.toDate() },
            },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    return {
        month: monthStart.format("MM/YYYY"),
        revenue: revenueMonth[0]?.total || 0,
    };
};


// ======================
// 4. Top customers (by spending)
// ======================
export const getTopCustomersService = async () => {
    const result = await Payment.aggregate([
        { $match: { status: "success" } },
        {
            $group: {
                _id: "$User",
                totalSpent: { $sum: "$amount" },
                count: { $sum: 1 },
            },
        },
        { $sort: { totalSpent: -1 } },
        { $limit: 5 },
    ]);

    // Populate user info
    return await Payment.populate(result, { path: "_id", select: "name email phone" });
};


// ======================
// 5. Summary Today
// ======================
export const getSummaryTodayService = async () => {
    const today = moment().startOf("day");

    const revenueToday = await Payment.countDocuments({
        status: "success",
        paidAt: { $gte: today.toDate() },
    });

    const total = await Payment.aggregate([
        {
            $match: { status: "success", paidAt: { $gte: today.toDate() } },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    return {
        date: today.format("DD/MM/YYYY"),
        revenue: total[0]?.total || 0,
        totalPayments: revenueToday,
    };
};


// ======================
// 6. Summary Month
// ======================
export const getSummaryMonthService = async () => {
    const monthStart = moment().startOf("month");

    const revenue = await Payment.aggregate([
        {
            $match: { status: "success", paidAt: { $gte: monthStart.toDate() } },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    return {
        month: monthStart.format("MM/YYYY"),
        revenue: revenue[0]?.total || 0,
    };
};
