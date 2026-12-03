import mongoose from "mongoose";
import DepartmentModel from "../models/department.model.js";
import { department_schema } from "../validations/joi.schema.validation.js";
import { createPagination } from "../utils/pagination.utils.js";

export const create = async (req, res) => {
    try {
        const { department_name } = req.body;
        const { error } = department_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === exist items ===
        const isExisted = await DepartmentModel.exists({ department_name: { $regex: new RegExp(`^${department_name.trim()}$`, 'i') } })
        if (isExisted) { return res.status(409).json({ success: false, message: "Already exists. Try another." }) };

        const result = await new DepartmentModel({ department_name: department_name }).save();

        if (result) {
            return res.status(201).json({
                success: true,
                message: 'Item Create Success',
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
        const dataFilter = { $or: [{ department_name: { $regex: searchQuery } }] }
        const [result, count] = await Promise.all([
            DepartmentModel.find(dataFilter).sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            DepartmentModel.countDocuments(dataFilter)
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
        const result = await DepartmentModel.findById(id).lean();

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
        const { department_name } = req.body;

        // === Basic field validation ===
        const { error } = department_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === find items ===
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const [isDepartment, isExisted] = await Promise.all([
            DepartmentModel.findById(id).lean(),
            DepartmentModel.exists({ department_name: { $regex: new RegExp(`^${department_name.trim()}$`, "i") }, _id: { $ne: id } })
        ]);

        if (!isDepartment) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (isExisted) { return res.status(409).json({ success: false, message: "Already exists. try another." }) };
        const result = await DepartmentModel.findByIdAndUpdate(id, { department_name: department_name }, { new: true })

        if (result) {
            return res.status(200).json({
                success: true,
                message: 'Item Update Success',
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

        // === find items ===
        const isDepartment = await DepartmentModel.findById(id).lean();
        if (!isDepartment) { return res.status(404).json({ success: false, message: "Item Not Found" }) }

        // === Check if student_count > 1 ===
        if (isDepartment.student_count > 0) {
            return res.status(400).json({ success: false, message: "The Department cannot be deleted because it contains items." });
        }

        const result = await DepartmentModel.findByIdAndDelete(id);
        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });

        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}