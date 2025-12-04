import {
    getRevenueByDayService,
    getRevenueByWeekService,
    getRevenueByMonthService,
    getTopCustomersService,
    getSummaryTodayService,
    getSummaryMonthService
} from "../../services/staffService.js";

export const getRevenueByDay = async (req, res) => {
    try {
        res.json(await getRevenueByDayService());
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const getRevenueByWeek = async (req, res) => {
    try {
        res.json(await getRevenueByWeekService());
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const getRevenueByMonth = async (req, res) => {
    try {
        res.json(await getRevenueByMonthService());
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const getTopCustomers = async (req, res) => {
    try {
        res.json(await getTopCustomersService());
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const getSummaryToday = async (req, res) => {
    try {
        res.json(await getSummaryTodayService());
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const getSummaryMonth = async (req, res) => {
    try {
        res.json(await getSummaryMonthService());
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
