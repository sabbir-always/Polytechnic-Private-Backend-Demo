import mongoose from "mongoose";
import { create_class_in_routine_schema, routine_schema } from "../validations/joi.schema.validation.js";
import { CreateClassInRoutineModel, RoutineModel } from "../models/routine.model.js";
import { createPagination } from "../utils/pagination.utils.js";
import SectionModel from "../models/section.model.js";
import SemesterModel from "../models/semester.model.js";
import TeacherModel from "../models/teacher.model.js";

export const create = async (req, res) => {
    try {
        const { routine_name, semester_id, section_id } = req.body;
        const { error } = routine_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(semester_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(section_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isExisted, isSemester, isSection, isCombination] = await Promise.all([
            RoutineModel.exists({ routine_name: { $regex: new RegExp(`^${routine_name.trim()}$`, 'i') } }),
            SemesterModel.findById(semester_id).lean(),
            SectionModel.findById(section_id).lean(),
            RoutineModel.exists({ semester_id: semester_id, section_id: section_id })
        ]);

        if (isExisted) { return res.status(409).json({ success: false, message: "Routine name already exists. Try another." }) };
        if (!isSemester) { return res.status(404).json({ success: false, message: "Semester Not Found" }) }
        if (!isSection) { return res.status(404).json({ success: false, message: "Section Not Found" }) }
        if (isCombination) { return res.status(409).json({ success: false, message: "A routine already exists for this semester and section combination." }) };

        const result = await new RoutineModel({
            routine_name: routine_name,
            semester_id: semester_id,
            section_id: section_id
        }).save();

        if (result) {
            return res.status(201).json({
                success: true,
                message: 'Routine Create Success',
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
        const dataFilter = { $or: [{ routine_name: { $regex: searchQuery } }] }

        const [routines, count] = await Promise.all([
            RoutineModel.find(dataFilter)
                .populate('semester_id', 'semester_name')
                .populate('section_id', 'section_name')
                .sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            RoutineModel.countDocuments(dataFilter)
        ]);

        const result = routines.map((routine) => {
            return {
                ...routine,
                semester_id: routine.semester_id._id,
                semester_name: routine.semester_id.semester_name,
                section_id: routine.section_id._id,
                section_name: routine.section_id.section_name
            }
        })

        if (result.length === 0) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Routine Show Success',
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

        const [routine, result] = await Promise.all([
            CreateClassInRoutineModel.find({ routine_id: id }).populate('teacher_id', 'full_name').lean(),
            RoutineModel.findById(id).populate('semester_id', 'semester_name').populate('section_id', 'section_name').lean()
        ])

        const formattedRoutine = routine.map(item => ({
            ...item,
            teacher_id: item.teacher_id._id,
            teacher_name: item.teacher_id.full_name
        }));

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
                    section_name: result.section_id.section_name,
                    routine: formattedRoutine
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
        const { routine_name, semester_id, section_id } = req.body;

        // === Basic field validation ===
        const { error } = routine_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        if (!mongoose.Types.ObjectId.isValid(semester_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(section_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isRoutine, isExisted, isSemester, isSection, isCombination] = await Promise.all([
            RoutineModel.findById(id).lean(),
            RoutineModel.exists({ routine_name: { $regex: new RegExp(`^${routine_name.trim()}$`, "i") }, _id: { $ne: id } }),
            SemesterModel.findById(semester_id).lean(),
            SectionModel.findById(section_id).lean(),
            RoutineModel.exists({ semester_id: semester_id, section_id: section_id, _id: { $ne: id } })
        ]);

        if (!isRoutine) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (isExisted) { return res.status(409).json({ success: false, message: "Already exists. Try another." }) };
        if (!isSemester) { return res.status(404).json({ success: false, message: "Semester Not Found" }) }
        if (!isSection) { return res.status(404).json({ success: false, message: "Section Not Found" }) }
        if (isCombination) { return res.status(409).json({ success: false, message: "A routine already exists for this semester and section combination." }) };

        const result = await RoutineModel.findByIdAndUpdate(id, {
            routine_name: routine_name,
            semester_id: semester_id,
            section_id: section_id
        }, { new: true })

        if (result) {
            return res.status(200).json({
                success: true,
                message: 'Routine Update Success',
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
        const isRoutine = await RoutineModel.findById(id).lean();
        if (!isRoutine) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }

        // === Check if class_count > 1 ===
        if (isRoutine.class_count > 0) {
            return res.status(403).json({ success: false, message: "The class cannot be deleted because it contains items." });
        }

        const result = await RoutineModel.findByIdAndDelete(id);

        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Routine Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const create_class = async (req, res) => {
    try {
        const { routine_id, class_days, class_period, subject_name, class_time, teacher_id } = req.body;
        const { error } = create_class_in_routine_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(teacher_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }
        if (!mongoose.Types.ObjectId.isValid(routine_id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }

        const [isRoutine, isTeacher, isCombination] = await Promise.all([
            RoutineModel.findById(routine_id).lean(),
            TeacherModel.findById(teacher_id).lean(),
            CreateClassInRoutineModel.exists({ routine_id: routine_id, class_days: class_days, class_period: class_period })
        ]);

        if (!isRoutine) { return res.status(404).json({ success: false, message: "Routine Not Found" }) }
        if (!isTeacher) { return res.status(404).json({ success: false, message: "Teacher Not Found" }) }
        if (isCombination) { return res.status(409).json({ success: false, message: `A class already exists on ${class_days} at ${class_period}.` }) };

        const result = await new CreateClassInRoutineModel({
            routine_id: routine_id,
            class_days: class_days,
            class_period: class_period,
            subject_name: subject_name,
            class_time: class_time,
            teacher_id: teacher_id
        }).save();

        if (result) {
            await Promise.all([
                TeacherModel.findByIdAndUpdate(teacher_id, { $inc: { class_count: 1 } }),
                RoutineModel.findByIdAndUpdate(routine_id, { $inc: { class_count: 1 } })
            ]);
            return res.status(201).json({
                success: true,
                message: 'Class Create Success',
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

export const single_class = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const result = await CreateClassInRoutineModel.findById(id).lean();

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

export const update_class = async (req, res) => {
    try {
        const { id } = req.params
        const { routine_id, class_days, class_period, subject_name, class_time, teacher_id } = req.body;
        const { error } = create_class_in_routine_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        if (!mongoose.Types.ObjectId.isValid(routine_id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        if (!mongoose.Types.ObjectId.isValid(teacher_id)) { return res.status(400).json({ success: false, message: "Invalid ID format" }) }

        const [isClass, isRoutine, isTeacher, isCombination] = await Promise.all([
            CreateClassInRoutineModel.findById(id).lean(),
            RoutineModel.findById(routine_id).lean(),
            TeacherModel.findById(teacher_id).lean(),
            CreateClassInRoutineModel.exists({ routine_id: routine_id, class_days: class_days, class_period: class_period, _id: { $ne: id } })
        ]);

        if (!isClass) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (!isRoutine) { return res.status(404).json({ success: false, message: "Routine Not Found" }) }
        if (!isTeacher) { return res.status(404).json({ success: false, message: "Teacher Not Found" }) }
        if (isCombination) { return res.status(409).json({ success: false, message: `A class already exists on ${class_days} at ${class_period}.` }) };

        const result = await CreateClassInRoutineModel.findByIdAndUpdate(id, {
            routine_id: routine_id,
            class_days: class_days,
            class_period: class_period,
            subject_name: subject_name,
            class_time: class_time,
            teacher_id: teacher_id
        }, { new: true })

        if (result) {

            if (isClass.teacher_id.toString() !== teacher_id) {
                await Promise.all([
                    SectionModel.findByIdAndUpdate(isClass.teacher_id, { $inc: { class_count: -1 } }),
                    SectionModel.findByIdAndUpdate(teacher_id, { $inc: { class_count: 1 } })
                ])
            }

            if (isClass.routine_id.toString() !== routine_id) {
                await Promise.all([
                    RoutineModel.findByIdAndUpdate(isClass.routine_id, { $inc: { class_count: -1 } }),
                    RoutineModel.findByIdAndUpdate(routine_id, { $inc: { class_count: 1 } })
                ]);
            }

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

export const destroy_class = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }

        // === find items ===
        const isClass = await CreateClassInRoutineModel.findById(id).lean();
        if (!isClass) { return res.status(404).json({ success: false, message: "Item Not Found" }) }

        const result = await CreateClassInRoutineModel.findByIdAndDelete(id);
        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {

            await Promise.all([
                TeacherModel.findByIdAndUpdate(isClass.teacher_id, { $inc: { class_count: -1 } }),
                RoutineModel.findByIdAndUpdate(isClass.routine_id, { $inc: { class_count: -1 } })
            ]);

            return res.status(200).json({
                success: true,
                message: 'Class Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

