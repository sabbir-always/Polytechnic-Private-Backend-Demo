import mongoose from "mongoose";

const SectionSchema = new mongoose.Schema({
    section_name: {
        type: String,
        trim: true,
        required: [true, "Section name is required"],
        minlength: [3, "Section name must be at least 3 characters"],
        maxlength: [50, "Section name cannot exceed 40 characters"]
    },
    class_time: {
        type: String,
        trim: true,
        required: [true, "Class Time is required"],
    },
    student_count: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const SectionModel = mongoose.model("Section", SectionSchema);
export default SectionModel;
