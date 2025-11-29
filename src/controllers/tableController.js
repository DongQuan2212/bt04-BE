import TableService from "../services/tableService.js";


export const createTable = async (req, res) => {
    try {
        const table = await TableService.createTable(req.body);
        return res.status(201).json({
            success: true,
            message: "Table created successfully",
            data: table
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// GET ALL TABLES

export const getAllTables = async (req, res) => {
    try {
        const tables = await TableService.getAllTables();
        return res.status(200).json({
            success: true,
            data: tables
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE TABLE BY ID

export const getTableById = async (req, res) => {
    try {
        const table = await TableService.getTableById(req.params.id);
        return res.status(200).json({
            success: true,
            data: table
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE TABLE

export const updateTable = async (req, res) => {
    try {
        const table = await TableService.updateTable(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: "Table updated successfully",
            data: table
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE TABLE

export const deleteTable = async (req, res) => {
    try {
        const table = await TableService.deleteTable(req.params.id);
        return res.status(200).json({
            success: true,
            message: "Table deleted successfully",
            data: table
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};


// GET AVAILABLE TABLES BY CAPACITY

export const getAvailableTables = async (req, res) => {
    try {
        const peopleCount = parseInt(req.query.people) || 1;

        const tables = await TableService.getAvailableTables(peopleCount);
        return res.status(200).json({
            success: true,
            data: tables
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
