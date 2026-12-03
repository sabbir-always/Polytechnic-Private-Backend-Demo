import mongoose from "mongoose";
import ClassNotesModel from "../models/class_notes.model.js";
import { class_notes } from "../validations/joi.schema.validation.js";
import { createPagination } from "../utils/pagination.utils.js";
import { createFormattedDate } from "../utils/common.utils.js";
import SemesterModel from "../models/semester.model.js";
import SectionModel from "../models/section.model.js";

export const create = async (req, res) => {
    try {
        const { date_and_time, semester_id, section_id, subject_name, chapter_name, chapter_notes } = req.body;
        const { error } = class_notes.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(semester_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(section_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isSemester, isSection] = await Promise.all([
            SemesterModel.findById(semester_id).lean(),
            SectionModel.findById(section_id).lean()
        ]);

        if (!isSemester) { return res.status(404).json({ success: false, message: "Semester Not Found" }) }
        if (!isSection) { return res.status(404).json({ success: false, message: "Section Not Found" }) }

        const result = await new ClassNotesModel({
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            semester_id: semester_id,
            section_id: section_id,
            subject_name: subject_name,
            chapter_name: chapter_name,
            chapter_notes: chapter_notes
        }).save();

        if (result) {
            return res.status(201).json({
                success: true,
                message: 'Notes Create Success',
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
        const { from_date = "", to_date = "", semester = "", section = "" } = req.query;

        // === search filter ===
        const dataFilter = { $or: [{ subject_name: { $regex: searchQuery } }] }

        // === date and time filter ===
        if (from_date || to_date) {
            dataFilter.date_and_time = {};
            if (from_date) { dataFilter.date_and_time.$gte = new Date(from_date) }
            if (to_date) { dataFilter.date_and_time.$lte = new Date(to_date) }
        }

        // === filter by semester ===
        if (semester && semester !== 'undefined' && semester !== "null" && semester !== "") {
            if (mongoose.Types.ObjectId.isValid(semester)) {
                dataFilter.semester_id = semester;
            } else {
                return res.status(400).json({
                    success: false, message: 'Invalid semester ID format'
                });
            }
        }

        // === filter by section ===
        if (section && section !== 'undefined' && section !== 'null' && section !== '') {
            if (mongoose.Types.ObjectId.isValid(section)) {
                dataFilter.section_id = section;
            } else {
                return res.status(400).json({
                    success: false, message: 'Invalid section ID format'
                });
            }
        }

        const [class_notes, count] = await Promise.all([
            ClassNotesModel.find(dataFilter)
                .populate('semester_id', 'semester_name')
                .populate('section_id', 'section_name')
                .sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            ClassNotesModel.countDocuments(dataFilter)
        ]);

        const result = class_notes.map((notes) => {
            return {
                ...notes,
                semester_id: notes.semester_id._id,
                semester_name: notes.semester_id.semester_name,
                section_id: notes.section_id._id,
                section_name: notes.section_id.section_name
            }
        })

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

        const result = await ClassNotesModel.findById(id)
            .populate([
                { path: 'semester_id', select: 'semester_name' },
                { path: 'section_id', select: 'section_name' }
            ]).lean();

        if (!result) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                payload: {
                    ...result,
                    semester_id: result.semester_id._id,
                    semester_name: result.semester_id.semester_name,
                    section_id: result.section_id._id,
                    section_name: result.section_id.section_name
                }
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
        const { date_and_time, semester_id, section_id, subject_name, chapter_name, chapter_notes } = req.body;

        const { error } = class_notes.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        if (!mongoose.Types.ObjectId.isValid(semester_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(section_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isClassNotes, isSemester, isSection] = await Promise.all([
            ClassNotesModel.findById(id).lean(),
            SemesterModel.findById(semester_id).lean(),
            SectionModel.findById(section_id).lean()
        ]);

        if (!isClassNotes) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (!isSemester) { return res.status(404).json({ success: false, message: "Semester Not Found" }) }
        if (!isSection) { return res.status(404).json({ success: false, message: "Section Not Found" }) }


        const result = await ClassNotesModel.findByIdAndUpdate(id, {
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            semester_id: semester_id,
            section_id: section_id,
            subject_name: subject_name,
            chapter_name: chapter_name,
            chapter_notes: chapter_notes
        }, { new: true })

        if (result) {
            return res.status(200).json({
                success: true,
                message: 'Class Update Success',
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
        const isClassRoutine = await ClassNotesModel.findById(id).lean();
        if (!isClassRoutine) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        const result = await ClassNotesModel.findByIdAndDelete(id);

        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Class Notes Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}