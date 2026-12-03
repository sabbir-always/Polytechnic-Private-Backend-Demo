import mongoose from "mongoose";
import ExpenseModel from "../models/expense.model.js";
import { createFormattedDate } from "../utils/common.utils.js";
import { createPagination } from "../utils/pagination.utils.js";
import { expense_schema } from "../validations/joi.schema.validation.js";

export const create = async (req, res) => {
    try {
        const { date_and_time, expense_name, expense_type, amount, notes } = req.body;
        const { error } = expense_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        const result = await new ExpenseModel({
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            expense_name: expense_name,
            expense_type: expense_type,
            amount: amount,
            notes: notes
        }).save();

        if (result) {
            return res.status(201).json({
                success: true,
                message: 'Expense Create Success',
                payload: result
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const show = async (req, res) => {
    try {
        const search = req.query.search || "";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const searchQuery = new RegExp('.*' + search + '.*', 'i');

        // === search filter ===
        const dataFilter = { $or: [{ expense_name: { $regex: searchQuery } }] }

        const [result, count] = await Promise.all([
            ExpenseModel.find(dataFilter).sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            ExpenseModel.countDocuments(dataFilter)
        ]);

        if (result.length === 0) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                pagination: createPagination(page, limit, count),
                payload: result,
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const single = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }

        const result = await ExpenseModel.findById(id).lean();
        if (!result) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                payload: result
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const update = async (req, res) => {
    try {
        const { id } = req.params
        const { date_and_time, expense_name, expense_type, amount, notes } = req.body;

        const { error } = expense_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const isExpense = await ExpenseModel.findById(id);
        if (!isExpense) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }

        const result = await ExpenseModel.findByIdAndUpdate(id, {
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            expense_name: expense_name,
            expense_type: expense_type,
            amount: amount,
            notes: notes
        }, { new: true })

        if (result) {
            return res.status(200).json({
                success: true,
                message: 'Expense Update Success',
                payload: result
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const destroy = async (req, res) => {
    try {

        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const isExpense = await ExpenseModel.findById(id).lean();
        
        if (!isExpense) { return res.status(404).json({ success: false, message: "Item Not Found" }) }
        const result = await ExpenseModel.findByIdAndDelete(id);

        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Expense Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}