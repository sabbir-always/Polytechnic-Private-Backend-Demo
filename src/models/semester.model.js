import mongoose from "mongoose";

const SemesterSchema = new mongoose.Schema({
    semester_name: {
        type: String,
        trim: true,
        unique: true,
        required: [true, "Semester name is required"],
        minlength: [3, "Semester name must be at least 3 characters"],
        maxlength: [30, "Semester name cannot exceed 30 characters"]
    },
    student_count: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const SemesterModel = mongoose.model("Semester", SemesterSchema);
export default SemesterModel;
