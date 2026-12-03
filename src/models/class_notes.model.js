import mongoose from "mongoose";

const ClassNotesSchema = new mongoose.Schema({
    date_and_time: {
        type: Date,
        default: Date.now
    },
    date_and_time_format: {
        type: String,
        default: null
    },
    semester_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Semester",
        required: [true, "Semester ID is required"]
    },
    section_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
        required: [true, "Section ID is required"]
    },
    subject_name: {
        type: String,
        trim: true,
        required: [true, "Subject name is required"]
    },
    chapter_name: {
        type: String,
        trim: true,
        required: [true, "Chapter name is required"],
        minlength: [3, "Chapter name must be at least 3 characters"],
        maxlength: [30, "Chapter name cannot exceed 30 characters"]
    },
    chapter_notes: {
        type: String,
        trim: true,
        minlength: [10, "Chapter notes must be at least 10 characters"],
        maxlength: [500, "Chapter notes cannot exceed 500 characters"],
        default: null
    }
}, { timestamps: true });

const ClassNotesModel = mongoose.model("ClassNotes", ClassNotesSchema);
export default ClassNotesModel;
