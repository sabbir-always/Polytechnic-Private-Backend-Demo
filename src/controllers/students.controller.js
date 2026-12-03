import mongoose from "mongoose";
import SectionModel from "../models/section.model.js"
import SemesterModel from "../models/semester.model.js"
import PaymentModel from "../models/payment.model.js";
import DepartmentModel from "../models/department.model.js";
import { students_schema } from "../validations/joi.schema.validation.js";
import { createPagination } from "../utils/pagination.utils.js";
import StudentModel from "../models/students.model.js";
import { createFormattedDate } from "../utils/common.utils.js";

export const create = async (req, res) => {
    try {
        const { date_and_time, first_name, last_name, phone, gender, blood_group, semester_id, section_id, department_id, semester_fee, religion, institute_name, guardian_name, guardian_phone, guardian_relation_ship, address, notes } = req.body;

        const { error } = students_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === find semester, section, department ===
        if (!mongoose.Types.ObjectId.isValid(semester_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(section_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(department_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isExistedPhone, isSemester, isSection, isDepartment] = await Promise.all([
            StudentModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, 'i') } }),
            SemesterModel.findById(semester_id).lean(),
            SectionModel.findById(section_id).lean(),
            DepartmentModel.findById(department_id).lean()
        ]);

        if (isExistedPhone) { return res.status(409).json({ success: false, message: "Phone already exists. try another." }) };
        if (!isSemester) { return res.status(404).json({ success: false, message: "Semester Not Found" }) }
        if (!isSection) { return res.status(404).json({ success: false, message: "Section Not Found" }) }
        if (!isDepartment) { return res.status(404).json({ success: false, message: "Department Not Found" }) }

        const result = await new StudentModel({
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            first_name: first_name,
            last_name: last_name,
            full_name: first_name + ' ' + last_name,
            phone: phone,
            gender: gender,
            blood_group: blood_group,
            semester_id: semester_id,
            section_id: section_id,
            department_id: department_id,
            semester_fee: semester_fee,
            semester_current_due: semester_fee,
            institute_name: institute_name,
            guardian_name: guardian_name,
            guardian_phone: guardian_phone,
            guardian_relation_ship: guardian_relation_ship,
            religion: religion,
            address: address,
            notes: notes
        }).save();

        if (result) {
            // === increment student count ===
            await Promise.all([
                SemesterModel.findByIdAndUpdate(semester_id, { $inc: { student_count: 1 } }),
                SectionModel.findByIdAndUpdate(section_id, { $inc: { student_count: 1 } }),
                DepartmentModel.findByIdAndUpdate(department_id, { $inc: { student_count: 1 } })
            ]);

            return res.status(201).json({
                success: true,
                message: 'Student Create Success',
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
        const { from_date = "", to_date = "", gender = "", blood_group = "", semester = "", section = "", department = "", payment_status = "" } = req.query;

        // === search filter ===
        const dataFilter = { $or: [{ full_name: { $regex: searchQuery } }, { phone: { $regex: searchQuery } }] }

        // === date and time filter ===
        if (from_date || to_date) {
            dataFilter.date_and_time = {};
            if (from_date) { dataFilter.date_and_time.$gte = new Date(from_date) }
            if (to_date) { dataFilter.date_and_time.$lte = new Date(to_date) }
        }

        // filter by gender and blood group
        if (gender && ["Male", "Female", "Other"].includes(gender)) { dataFilter.gender = gender };
        if (blood_group && ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].includes(blood_group)) { dataFilter.blood_group = blood_group };

        if (payment_status === "paid") { dataFilter.semester_current_due = 0 }
        if (payment_status === "due") { dataFilter.semester_fee_paid = 0 }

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

        // === filter by department ===
        if (department && department !== 'undefined' && department !== 'null' && department !== '') {
            if (mongoose.Types.ObjectId.isValid(department)) {
                dataFilter.department_id = department;
            } else {
                return res.status(400).json({
                    success: false, message: 'Invalid Department ID format'
                });
            }
        }

        const [students, count] = await Promise.all([
            StudentModel.find(dataFilter)
                .populate('department_id', 'department_name')
                .populate('semester_id', 'semester_name')
                .populate('section_id', 'section_name')
                .sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            StudentModel.countDocuments(dataFilter)
        ]);

        const result = students.map((student) => {
            return {
                ...student,
                department_id: student.department_id._id,
                department_name: student.department_id.department_name,
                semester_id: student.semester_id._id,
                semester_name: student.semester_id.semester_name,
                section_id: student.section_id._id,
                section_name: student.section_id.section_name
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

export const show_semester_current_due = async (req, res) => {
    try {
        const search = req.query.search || "";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const searchQuery = new RegExp('.*' + search + '.*', 'i');

        // === search filter ===
        const dataFilter = { semester_current_due: { $gt: 0 }, $or: [{ full_name: { $regex: searchQuery } }, { phone: { $regex: searchQuery } }] }

        const [students, count] = await Promise.all([
            StudentModel.find(dataFilter)
                .select('full_name phone semester_current_due semester_id')
                .populate('semester_id', 'semester_name').sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            StudentModel.countDocuments(dataFilter)
        ]);

        const result = students.map((studnet) => {
            return {
                _id: studnet._id,
                student: `${studnet.full_name} - ${studnet.semester_id.semester_name} - ${studnet.semester_current_due} Tk - ${studnet.phone}`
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

        const [result, payments_history] = await Promise.all([
            StudentModel.findById(id)
                .populate('department_id', 'department_name')
                .populate('semester_id', 'semester_name')
                .populate('section_id', 'section_name')
                .lean(),
            PaymentModel.find({ student_id: id }).lean()
        ]);

        if (!result) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                payload: {
                    ...result,
                    department_id: result.department_id._id,
                    department_name: result.department_id.department_name,
                    semester_id: result.semester_id._id,
                    semester_name: result.semester_id.semester_name,
                    section_id: result.section_id._id,
                    section_name: result.section_id.section_name,
                    payments_history: payments_history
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
        const { date_and_time, first_name, last_name, phone, gender, blood_group, semester_id, section_id, department_id, semester_fee, institute_name, guardian_name, guardian_phone, guardian_relation_ship, religion, address, notes } = req.body;

        const { error } = students_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === find items ===
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        if (!mongoose.Types.ObjectId.isValid(semester_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(section_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(department_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isStudent, isExistedPhone, isSemester, isSection, isDepartment] = await Promise.all([
            StudentModel.findById(id).lean(),
            StudentModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, "i") }, _id: { $ne: id } }),
            SemesterModel.findById(semester_id).lean(),
            SectionModel.findById(section_id).lean(),
            DepartmentModel.findById(department_id).lean()
        ]);

        if (!isStudent) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (isExistedPhone) { return res.status(400).json({ success: false, message: "Phone already exists. Try another." }) }
        if (!isSemester) { return res.status(404).json({ success: false, message: "Semester Not Found" }) }
        if (!isSection) { return res.status(404).json({ success: false, message: "Section Not Found" }) }
        if (!isDepartment) { return res.status(404).json({ success: false, message: "Department Not Found" }) }

        // === Calculate Due ===
        let alreadyPaid = isStudent.semester_fee_paid || 0;
        if (Number(semester_fee) < alreadyPaid) {
            return res.status(400).json({ success: false, message: "Semester fee cannot be less than already paid amount." });
        }

        const result = await StudentModel.findByIdAndUpdate(id, {
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            first_name: first_name,
            last_name: last_name,
            full_name: first_name + ' ' + last_name,
            phone: phone,
            gender: gender,
            blood_group: blood_group,
            semester_id: semester_id,
            section_id: section_id,
            department_id: department_id,
            semester_fee: semester_fee,
            semester_current_due: Number(semester_fee) - alreadyPaid,
            institute_name: institute_name,
            guardian_name: guardian_name,
            guardian_phone: guardian_phone,
            guardian_relation_ship: guardian_relation_ship,
            religion: religion,
            address: address,
            notes: notes
        }, { new: true })

        if (result) {
            // === increment and decrement student count ===
            if (isStudent.section_id.toString() !== section_id) {
                await Promise.all([
                    SectionModel.findByIdAndUpdate(section_id, { $inc: { student_count: 1 } }),
                    SectionModel.findByIdAndUpdate(isStudent.section_id, { $inc: { student_count: -1 } }),
                ]);
            }

            if (isStudent.semester_id.toString() !== semester_id) {
                await Promise.all([
                    SemesterModel.findByIdAndUpdate(isStudent.semester_id, { $inc: { student_count: -1 } }),
                    SemesterModel.findByIdAndUpdate(semester_id, { $inc: { student_count: 1 } })
                ]);
            }
            if (isStudent.department_id.toString() !== department_id) {
                await Promise.all([
                    DepartmentModel.findByIdAndUpdate(isStudent.department_id, { $inc: { student_count: -1 } }),
                    DepartmentModel.findByIdAndUpdate(department_id, { $inc: { student_count: 1 } })
                ]);
            }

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
        const isStudent = await StudentModel.findById(id).lean();
        if (!isStudent) { return res.status(404).json({ success: false, message: "Item Not Found" }) }
        const result = await StudentModel.findByIdAndDelete(id);

        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {
            await Promise.all([
                PaymentModel.deleteMany({ student_id: id }),
                SemesterModel.findByIdAndUpdate(isStudent.semester_id, { $inc: { student_count: -1 } }),
                SectionModel.findByIdAndUpdate(isStudent.section_id, { $inc: { student_count: -1 } }),
                DepartmentModel.findByIdAndUpdate(isStudent.department_id, { $inc: { student_count: -1 } }),
            ]);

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