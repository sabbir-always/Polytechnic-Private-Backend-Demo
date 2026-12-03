import mongoose from "mongoose";
import TeacherModel from "../models/teacher.model.js";
import DepartmentModel from "../models/department.model.js";
import { createPagination } from "../utils/pagination.utils.js";
import { teacher_schema } from "../validations/joi.schema.validation.js";

export const create = async (req, res) => {
    try {
        const { first_name, last_name, phone, email, department_id, religion, blood_group } = req.body;
        const { error } = teacher_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }
        if (!mongoose.Types.ObjectId.isValid(department_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isExistedPhone, isExistedEmail, isDepartment] = await Promise.all([
            TeacherModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, 'i') } }),
            TeacherModel.exists({ email: { $regex: new RegExp(`^${email.trim()}$`, 'i') } }),
            DepartmentModel.findById(department_id).lean()
        ]);

        if (isExistedPhone) { return res.status(409).json({ success: false, message: "Phone already exists. try another." }) };
        if (isExistedEmail) { return res.status(409).json({ success: false, message: "Email already exists. try another." }) };
        if (!isDepartment) { return res.status(404).json({ success: false, message: "Department Not Found" }) }

        const result = await new TeacherModel({
            first_name: first_name,
            last_name: last_name,
            full_name: first_name + ' ' + last_name,
            phone: phone,
            email: email,
            department_id: department_id,
            religion: religion,
            blood_group: blood_group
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
        const dataFilter = { $or: [{ full_name: { $regex: searchQuery } }, { email: { $regex: searchQuery } }, { phone: { $regex: searchQuery } }] }

        const [teachers, count] = await Promise.all([
            TeacherModel.find(dataFilter).populate('department_id', 'department_name').limit(limit).skip((page - 1) * limit).lean(),
            TeacherModel.countDocuments(dataFilter)
        ]);

        const result = teachers.map((teacher) => {
            return {
                ...teacher,
                department_id: teacher.department_id._id,
                department_name: teacher.department_id.department_name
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
        const result = await TeacherModel.findById(id).populate('department_id', 'department_name').lean();

        if (!result) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                payload: {
                    ...result,
                    department_id: result.department_id._id,
                    department_name: result.department_id.department_name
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
        const { first_name, last_name, phone, email, department_id, religion, blood_group } = req.body;

        // === Basic field validation ===
        const { error } = teacher_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === find items ===
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        if (!mongoose.Types.ObjectId.isValid(department_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isTeacher, isExistedPhone, isExistedEmail, isDepartment] = await Promise.all([
            TeacherModel.findById(id).lean(),
            TeacherModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, "i") }, _id: { $ne: id } }),
            TeacherModel.exists({ email: { $regex: new RegExp(`^${email.trim()}$`, "i") }, _id: { $ne: id } }),
            DepartmentModel.findById(department_id).lean()
        ]);

        if (!isTeacher) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (isExistedPhone) { return res.status(409).json({ success: false, message: "Phone already exists. Try another." }) }
        if (isExistedEmail) { return res.status(409).json({ success: false, message: "Email already exists. Try another." }) }
        if (!isDepartment) { return res.status(404).json({ success: false, message: "Department Not Found" }) }

        const result = await TeacherModel.findByIdAndUpdate(id, {
            first_name: first_name,
            last_name: last_name,
            full_name: first_name + ' ' + last_name,
            phone: phone,
            email: email,
            department_id: department_id,
            religion: religion,
            blood_group: blood_group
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
        const isTeacher = await TeacherModel.findById(id).lean();
        if (!isTeacher) { return res.status(404).json({ success: false, message: "Item Not Found" }) }

        // === Check if student_count > 1 ===
        if (isTeacher.class_count > 0) {
            return res.status(403).json({ success: false, message: "The teacher cannot be deleted because it contains items." });
        }

        const result = await TeacherModel.findByIdAndDelete(id);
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