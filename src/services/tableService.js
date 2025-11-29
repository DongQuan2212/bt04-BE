import Table from "../models/Table.js";

class TableService {

    // =============================
    // CREATE TABLE
    // =============================
    static async createTable(data) {
        const {tableNumber} = data;

        const existingTable = await Table.findOne({tableNumber});
        if (existingTable) {
            throw new Error("Table number already exists");
        }

        const table = await Table.create(data);
        return table;
    }

    // =============================
    // GET ALL TABLES
    // =============================
    static async getAllTables(filter = {}) {
        const tables = await Table.find(filter).sort({capacity: 1});
        return tables;
    }

    // =============================
    // GET SINGLE TABLE
    // =============================
    static async getTableById(id) {
        const table = await Table.findById(id);
        if (!table) {
            throw new Error("Table not found");
        }
        return table;
    }

    // =============================
    // UPDATE TABLE
    // =============================
    static async updateTable(id, data) {
        const table = await Table.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true,
        });

        if (!table) {
            throw new Error("Table not found");
        }

        return table;
    }

    // =============================
    // DELETE TABLE
    // =============================
    static async deleteTable(id) {
        const table = await Table.findByIdAndDelete(id);

        if (!table) {
            throw new Error("Table not found");
        }

        return table;
    }

    // =============================
    // GET AVAILABLE TABLES BY CAPACITY
    // =============================
    static async getAvailableTables(peopleCount) {
        return await Table.find({
            capacity: {$gte: peopleCount},
            status: "available"
        }).sort({capacity: 1});
    }

}

export default TableService;
