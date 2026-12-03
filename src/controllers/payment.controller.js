import mongoose from "mongoose";
import PaymentModel from "../models/payment.model.js"
import StudentModel from "../models/students.model.js"
import { payment_schema } from "../validations/joi.schema.validation.js";
import { createPagination } from "../utils/pagination.utils.js";
import { createFormattedDate } from "../utils/common.utils.js";

export const create = async (req, res) => {
    try {
        const { date_and_time, student_id, payment, payment_method } = req.body;
        const { error } = payment_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === find student ===
        if (!mongoose.Types.ObjectId.isValid(student_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        const isStudent = await StudentModel.findById(student_id).lean();
        if (!isStudent) { return res.status(404).json({ success: false, message: "Student Not Found" }) }

        // === payment amount validation ===
        if (Number(payment) > isStudent.semester_current_due) {
            return res.status(400).json({ success: false, message: `Payment amount cannot exceed current due (${isStudent.semester_current_due}).` });
        }

        const result = await new PaymentModel({
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            student_id: student_id,
            payment: Number(payment),
            payment_method: payment_method,
            current_due: isStudent.semester_current_due - Number(payment || 0)
        }).save();

        if (result) {
            await StudentModel.findByIdAndUpdate(student_id, {
                $inc: {
                    semester_fee_paid: Number(payment),
                    semester_current_due: - Number(payment)
                }
            }, { new: true });

            return res.status(201).json({
                success: true,
                message: 'Student Payment Success',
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

        //=== search filter ===
        const dataFilter = {}

        if (search) {
            const students = await StudentModel.find({ $or: [{ full_name: { $regex: searchQuery } }, { phone: { $regex: searchQuery } }] }).select('_id').lean();
            const studentIds = students.map(student => student._id);
            dataFilter.student_id = { $in: studentIds };
        }

        const [payments, count] = await Promise.all([
            PaymentModel.find(dataFilter)
                .populate({
                    path: 'student_id', select: 'full_name phone semester_fee',
                    populate: [{ path: 'department_id', select: 'department_name' }, { path: 'semester_id', select: 'semester_name' }]
                }).sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            PaymentModel.countDocuments(dataFilter),
        ]);

        const result = payments.map((payment) => {
            return {
                ...payment,
                student_id: payment.student_id._id,
                student_name: payment.student_id.full_name,
                student_phone: payment.student_id.phone,
                department: payment.student_id.department_id.department_name || null,
                semester: payment.student_id.semester_id.semester_name || null,
                semester_fee: payment.student_id.semester_fee,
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
        const result = await PaymentModel.findById(id)
            .populate({ path: 'student_id', select: 'full_name phone', populate: [{ path: 'semester_id', select: 'semester_name' }] }).lean();

        if (!result) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Item Show Success',
                payload: {
                    ...result,
                    student_id: result.student_id._id,
                    student_name: result.student_id.full_name,
                    student_phone: result.student_id.phone,
                    semester_name: result.student_id.semester_id.semester_name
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
        const { date_and_time, student_id, payment, payment_method } = req.body;

        const { error } = payment_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        if (!mongoose.Types.ObjectId.isValid(student_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isPayment, isStudent] = await Promise.all([
            PaymentModel.findById(id).lean(),
            StudentModel.findById(student_id).lean()
        ]);

        if (!isPayment) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (!isStudent) { return res.status(404).json({ success: false, message: "Student Not Found" }) }

        // === payment amount validation ===
        const isRestoreDue = isStudent.semester_current_due + Number(isPayment.payment);
        if (Number(payment) > isRestoreDue) {
            return res.status(400).json({ success: false, message: `Payable amount cannot exceed current due (${isRestoreDue}).` });
        }

        const result = await PaymentModel.findByIdAndUpdate(id, {
            date_and_time: date_and_time,
            date_and_time_format: createFormattedDate(date_and_time),
            student_id: student_id,
            payment: payment,
            payment_method: payment_method,
            current_due: isRestoreDue - Number(payment || 0)
        }, { new: true })

        if (result) {
            await StudentModel.findByIdAndUpdate(student_id, {
                $inc: {
                    semester_fee_paid: Number(payment) - Number(isPayment.payment),
                    semester_current_due: - (Number(payment) - Number(isPayment.payment))
                }
            }, { new: true });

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

        const isPayment = await PaymentModel.findById(id).lean();
        if (!isPayment) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }

        const result = await PaymentModel.findByIdAndDelete(id);

        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {
            await StudentModel.findByIdAndUpdate(isPayment.student_id, {
                $inc: {
                    semester_fee_paid: -Number(isPayment.payment),
                    semester_current_due: Number(isPayment.payment)
                }
            }, { new: true })

            return res.status(200).json({
                success: true,
                message: 'Payment Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}