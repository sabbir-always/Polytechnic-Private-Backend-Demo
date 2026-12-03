import mongoose from "mongoose";
import SectionModel from "../models/section.model.js"
import { section_schema } from "../validations/joi.schema.validation.js";
import { createPagination } from "../utils/pagination.utils.js";

export const create = async (req, res) => {
    try {
        const { section_name, class_time } = req.body;
        const { error } = section_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === exist items ===
        const isExisted = await SectionModel.exists({ section_name: { $regex: new RegExp(`^${section_name.trim()}$`, 'i') } })
        if (isExisted) { return res.status(409).json({ success: false, message: "Already exists. Try another." }) };

        const result = await new SectionModel({
            section_name: section_name,
            class_time: class_time
        }).save();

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
        const dataFilter = { $or: [{ section_name: { $regex: searchQuery } }] }

        const [result, count] = await Promise.all([
            SectionModel.find(dataFilter).sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            SectionModel.countDocuments(dataFilter)
        ]);

        if (result.length === 0) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                pagination: createPagination(page, limit, count),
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

export const single = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const result = await SectionModel.findById(id).lean()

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
        const { section_name, class_time } = req.body;

        // === Basic field validation ===
        const { error } = section_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        
        const [isSection, isExisted] = await Promise.all([
            SectionModel.findById(id).lean(),
            SectionModel.exists({ section_name: { $regex: new RegExp(`^${section_name.trim()}$`, "i") }, _id: { $ne: id } })
        ]);

        if (!isSection) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (isExisted) { return res.status(409).json({ success: false, message: "Already exists. try another." }) };

        const result = await SectionModel.findByIdAndUpdate(id, {
            section_name: section_name,
            class_time: class_time
        }, { new: true })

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
        const isSection = await SectionModel.findById(id).lean();
        if (!isSection) { return res.status(404).json({ success: false, message: "Item Not Found" }) }

        // === Check if student_count > 1 ===
        if (isSection.student_count > 0) {
            return res.status(400).json({ success: false, message: "The section cannot be deleted because it contains items." });
        }

        const result = await SectionModel.findByIdAndDelete(id);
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