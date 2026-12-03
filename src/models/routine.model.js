import mongoose from "mongoose";

const RoutineSchema = new mongoose.Schema({
    routine_name: {
        type: String,
        trim: true,
        required: [true, "Routine name is required"],
        minlength: [3, "Routine name must be at least 3 characters"],
        maxlength: [30, "Routine name cannot exceed 30 characters"]
    },
    semester_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Semester",
        required: [true, "Semester is required"],
    },
    section_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
        required: [true, "Section is required"],
    },
    class_count: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const CreateClassInRoutineSchema = new mongoose.Schema({
    routine_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Routine",
        required: [true, "Routine ID is required"],
    },
    subject_name: {
        type: String,
        trim: true,
        required: [true, "Subject name is required"],
        minlength: [3, "Subject name must be at least 3 characters"],
        maxlength: [30, "Subject name cannot exceed 30 characters"]
    },
    class_days: {
        type: String,
        trim: true,
        required: [true, "Day is required"],
        enum: ["saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday"]
    },
    class_period: {
        type: String,
        trim: true,
        required: [true, "Class period is required"],
        enum: ["1st_period", "2nd_period", "3rd_period", "4th_period"]
    },
    class_time: {
        type: String,
        trim: true,
        required: [true, "Start Time is required"],
    },
    teacher_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Teacher",
        required: [true, "Teacher is required"],
    }
}, { timestamps: true });

const RoutineModel = mongoose.model("Routine", RoutineSchema);
const CreateClassInRoutineModel = mongoose.model("CreateClassInRoutine", CreateClassInRoutineSchema);
export { RoutineModel, CreateClassInRoutineModel };