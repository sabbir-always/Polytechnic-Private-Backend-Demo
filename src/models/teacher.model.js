import mongoose from "mongoose";

const TeacherSchema = new mongoose.Schema({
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
    email: {
        type: String,
        trim: true,
        unique: true,
        lowercase: true,
        minlength: [8, "Email must be at least 8 characters"],
        match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"]
    },
    department_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        required: [true, "Department is required"],
    },
    religion: {
        type: String,
        trim: true,
        enum: ["Islam", "Hindu", "Christian", "Buddhism", "Other"],
        default: null
    },
    blood_group: {
        type: String,
        trim: true,
        enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
        default: null
    },
    class_count: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const TeacherModel = mongoose.model("Teacher", TeacherSchema);
export default TeacherModel;
