import mongoose from "mongoose";
import SemesterModel from "../models/semester.model.js"
import { semester_schema } from "../validations/joi.schema.validation.js";
import { createPagination } from "../utils/pagination.utils.js";

export const create = async (req, res) => {
    try {
        const { semester_name } = req.body;
        const { error } = semester_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === exist items ===
        const isExisted = await SemesterModel.exists({ semester_name: { $regex: new RegExp(`^${semester_name.trim()}$`, 'i') } })
        if (isExisted) { return res.status(409).json({ success: false, message: "Already exists. Try another." }) };
        const result = await new SemesterModel({ semester_name: semester_name }).save();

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
        const dataFilter = { $or: [{ semester_name: { $regex: searchQuery } }] }

        const [result, count] = await Promise.all([
            SemesterModel.find(dataFilter).sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            SemesterModel.countDocuments(dataFilter)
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

        const result = await SemesterModel.findById(id).lean();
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
        const { semester_name } = req.body;

        // === Basic field validation ===
        const { error } = semester_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }

        const [isSemester, isExisted] = await Promise.all([
            SemesterModel.findById(id).lean(),
            SemesterModel.exists({ semester_name: { $regex: new RegExp(`^${semester_name.trim()}$`, "i") }, _id: { $ne: id } })
        ]);

        if (!isSemester) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (isExisted) { return res.status(409).json({ success: false, message: "Already exists. Try another." }) };
        const result = await SemesterModel.findByIdAndUpdate(id, { semester_name: semester_name }, { new: true })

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
        const isSemester = await SemesterModel.findById(id).lean();
        if (!isSemester) { return res.status(404).json({ success: false, message: "Item Not Found" }) }

        // === Check if student_count > 1 ===
        if (isSemester.student_count > 0) {
            return res.status(403).json({ success: false, message: "The semester cannot be deleted because it contains items." });
        }

        const result = await SemesterModel.findByIdAndDelete(id);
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