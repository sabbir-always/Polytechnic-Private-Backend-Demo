import mongoose from "mongoose";
import { tournament_schema } from "../validations/joi.schema.validation.js";
import { createPagination } from "../utils/pagination.utils.js";
import { createFormattedDate } from "../utils/common.utils.js";
import TournamentModel from "../models/tournament.model.js";
import DepartmentModel from "../models/department.model.js";
import SemesterModel from "../models/semester.model.js";

export const create = async (req, res) => {
    try {
        const { date_and_time, name, phone, institute_name, semester_name, department_name, gender, jersey_name, jersey_number, jersey_size, notes } = req.body;
        const { error } = tournament_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        const [isExistedPhone, isExistedJerseyNumber] = await Promise.all([
            TournamentModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, 'i') } }),
            TournamentModel.exists({ jersey_number: { $regex: new RegExp(`^${jersey_number.trim()}$`, 'i') } })
        ]);

        if (isExistedPhone) { return res.status(409).json({ success: false, message: "Phone already exists. try another." }) };
        if (isExistedJerseyNumber) { return res.status(409).json({ success: false, message: "Jersey number already exists. try another." }) };

        const result = await new TournamentModel({
            date_and_time: date_and_time || new Date(),
            date_and_time_format: createFormattedDate(date_and_time || new Date()),
            name: name,
            phone: phone,
            institute_name: institute_name,
            semester_name: semester_name,
            department_name: department_name,
            gender: gender,
            jersey_name: jersey_name,
            jersey_number: jersey_number,
            jersey_size: jersey_size,
            notes: notes
        }).save();

        if (result) {
            return res.status(201).json({
                success: true,
                message: 'Student Register Success',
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
        const { from_date = "", to_date = "", gender = "", semester = "", jersey_size, payment_status = "" } = req.query;

        // === search filter ===
        const dataFilter = { $or: [{ name: { $regex: searchQuery } }, { phone: { $regex: searchQuery } }] }

        // === date and time filter ===
        if (from_date || to_date) {
            dataFilter.date_and_time = {};
            if (from_date) { dataFilter.date_and_time.$gte = new Date(from_date) }
            if (to_date) { dataFilter.date_and_time.$lte = new Date(to_date) }
        }

        // filter by gender and blood group
        if (semester && ["1st_Semester", "2nd_Semester", "3rd_Semester", "4th_Semester", "5th_Semester", "6th_Semester", "7th_Semester", "8th_Semester"].includes(semester)) { dataFilter.semester_name = semester };
        if (gender && ["Male", "Female", "Other"].includes(gender)) { dataFilter.gender = gender };
        if (jersey_size && ["S", "M", "L", "XL", "XXL", "XXXL"].includes(jersey_size)) { dataFilter.jersey_size = jersey_size };
        if (payment_status === "paid") { dataFilter.payment_amount = { $gt: 0 } }
        if (payment_status === "due") { dataFilter.payment_amount = 0 }

        const [result, count, total_payment] = await Promise.all([
            TournamentModel.find(dataFilter).sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            TournamentModel.countDocuments(dataFilter),
            TournamentModel.aggregate([{ $group: { _id: null, total: { $sum: "$payment_amount" } } }]),
        ]);

        if (result.length === 0) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                total_collection: total_payment.length > 0 ? total_payment[0].total : 0,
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
        const [result] = await Promise.all([TournamentModel.findById(id).lean()]);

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
        const { date_and_time, name, phone, institute_name, semester_name, department_name, gender, jersey_name, jersey_number, jersey_size, payment_amount, payment_method, notes } = req.body;

        const { error } = tournament_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === find items ===
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const isStudent = await TournamentModel.findById(id).lean();
        if (!isStudent) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }

        const [isExistedPhone, isExistedJerseyNumber, isSemester, isDepartment] = await Promise.all([
            TournamentModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, "i") }, _id: { $ne: id } }),
            TournamentModel.exists({ jersey_number: { $regex: new RegExp(`^${jersey_number.trim()}$`, "i") }, _id: { $ne: id } })
        ]);

        if (isExistedPhone) { return res.status(409).json({ success: false, message: "Phone already exists. try another." }) };
        if (isExistedJerseyNumber) { return res.status(409).json({ success: false, message: "Jersey number already exists. try another." }) };

        const result = await TournamentModel.findByIdAndUpdate(id, {
            date_and_time: date_and_time || new Date(),
            date_and_time_format: createFormattedDate(date_and_time || new Date()),
            name: name,
            phone: phone,
            institute_name: institute_name,
            semester_name: semester_name,
            department_name: department_name,
            gender: gender,
            jersey_name: jersey_name,
            jersey_number: jersey_number,
            jersey_size: jersey_size,
            payment_amount: payment_amount,
            payment_method: payment_method,
            notes: notes
        }, { new: true })

        if (result) {
            return res.status(200).json({
                success: true,
                message: 'Student Update Success',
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
        const isStudent = await TournamentModel.findById(id).lean();
        if (!isStudent) { return res.status(404).json({ success: false, message: "Item Not Found" }) }
        const result = await TournamentModel.findByIdAndDelete(id);

        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Student Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}