import mongoose from "mongoose";

const DepartmentSchema = new mongoose.Schema({
    department_name: {
        type: String,
        trim: true,
        unique: true,
        required: [true, "Department name is required"],
        minlength: [3, "Department name must be at least 3 characters"],
        maxlength: [30, "Department name cannot exceed 30 characters"]
    },
    student_count: {
        type: Number,
        default: 0
    },
}, { timestamps: true });

const DepartmentModel = mongoose.model("Department", DepartmentSchema);
export default DepartmentModel;
