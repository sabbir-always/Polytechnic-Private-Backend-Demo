import mongoose from "mongoose";

const StudentSchema = new mongoose.Schema({
    date_and_time: {
        type: Date,
        required: [true, "Date and time is required"]
    },
    date_and_time_format: {
        type: String,
        default: null // auto fill
    },
    first_name: {
        type: String,
        trim: true,
        required: [true, "First Name is required"],
        minlength: [3, "First Name must be at least 3 characters"],
        maxlength: [15, "First Name cannot exceed 15 characters"]
    },
    last_name: {
        type: String,
        trim: true,
        required: [true, "Last Name is required"],
        minlength: [3, "Last Name must be at least 3 characters"],
        maxlength: [15, "Last Name cannot exceed 15 characters"]
    },
    full_name: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true,
        unique: true,
        required: [true, "Phone is required"],
        minlength: [11, "Phone must be at least 11 characters"],
        maxlength: [11, "Phone cannot exceed 11 characters"]
    },
    semester_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Semester",
        required: [true, "Semester ID is required"],
    },
    section_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
        required: [true, "Section ID is required"],
    },
    department_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        required: [true, "Department ID is required"],
    },
    semester_fee: {
        type: Number,
        trim: true,
        required: [true, "Semester Fee is required"],
    },
    semester_fee_paid: {
        type: Number,
        trim: true,
        default: 0 // auto fill
    },
    semester_current_due: {
        type: Number,
        trim: true,
        default: 0 // auto fill
    },
    gender: {
        type: String,
        trim: true,
        enum: ["Male", "Female", "Other"],
        default: null
    },
    blood_group: {
        type: String,
        trim: true,
        enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
        default: null
    },
    religion: {
        type: String,
        trim: true,
        enum: ["Islam", "Hindu", "Christian", "Buddhism", "Other"],
        default: null
    },
    institute_name: {
        type: String,
        trim: true,
        minlength: [3, "Name must be at least 3 characters"],
        maxlength: [50, "Name cannot exceed 50 characters"],
        default: null
    },
    guardian_name: {
        type: String,
        trim: true,
        minlength: [3, "Name must be at least 3 characters"],
        maxlength: [30, "Name cannot exceed 30 characters"],
        default: null
    },
    guardian_phone: {
        type: String,
        trim: true,
        minlength: [11, "Phone must be at least 11 characters"],
        maxlength: [11, "Phone cannot exceed 11 characters"],
        default: null
    },
    guardian_relation_ship: {
        type: String,
        trim: true,
        enum: ["Father", "Mother", "Brother", "Sister", "Uncle", "Others"],
        default: null
    },
    address: {
        type: String,
        trim: true,
        minlength: [10, "Note must be at least 10 characters"],
        maxlength: [100, "Note cannot exceed 100 characters"],
        default: null
    },
    status: {
        type: String,
        trim: true,
        enum: ["active", "inactive", "delete"],
        default: "active"
    },
    notes: {
        type: String,
        trim: true,
        minlength: [10, "Note must be at least 10 characters"],
        maxlength: [100, "Note cannot exceed 100 characters"],
        default: null
    }
}, { timestamps: true });

const StudentModel = mongoose.model("Students", StudentSchema);
export default StudentModel;
