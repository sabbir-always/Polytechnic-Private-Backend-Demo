import mongoose from "mongoose";

const TournamentSchema = new mongoose.Schema({
    date_and_time: {
        type: Date,
        default: Date.now
    },
    date_and_time_format: {
        type: String,
        default: null
    },
    name: {
        type: String,
        trim: true,
        required: [true, "Name is required"],
        minlength: [3, "Name must be at least 3 characters"],
        maxlength: [30, "Name cannot exceed 30 characters"]
    },
    phone: {
        type: String,
        trim: true,
        unique: true,
        required: [true, "Phone is required"],
        minlength: [11, "Phone must be at least 11 characters"],
        maxlength: [11, "Phone cannot exceed 11 characters"]
    },
    institute_name: {
        type: String,
        trim: true,
        minlength: [3, "Name must be at least 3 characters"],
        maxlength: [50, "Name cannot exceed 50 characters"],
    },
    semester_name: {
        type: String,
        trim: true,
        required: [true, "Semester is required"],
        enum: ["1st_Semester", "2nd_Semester", "3rd_Semester", "4th_Semester", "5th_Semester", "6th_Semester", "7th_Semester", "8th_Semester"],
    },
    department_name: {
        type: String,
        trim: true,
        required: [true, "Department Name is required"],
        minlength: [3, "Department Name must be at least 3 characters"],
        maxlength: [20, "Department Name cannot exceed 20 characters"]
    },
    gender: {
        type: String,
        trim: true,
        required: [true, "Gender is required"],
        enum: ["Male", "Female", "Other"],
    },
    jersey_name: {
        type: String,
        trim: true,
        required: [true, "Jersey Name is required"],
        minlength: [3, "Jersey Name must be at least 3 characters"],
        maxlength: [20, "Jersey Name cannot exceed 20 characters"]
    },
    jersey_number: {
        type: String,
        trim: true,
        unique: true,
        required: [true, "Jersey Number is required"],
        minlength: [1, "Jersey Number must be at least 1 characters"],
        maxlength: [3, "Jersey Number cannot exceed 3 characters"]
    },
    jersey_size: {
        type: String,
        trim: true,
        required: [true, "Jersey Size is required"],
        enum: ["S", "M", "L", "XL", "XXL", "XXXL"]
    },
    payment_amount: {
        type: Number,
        trim: true,
        default: 0
    },
    payment_method: {
        type: String,
        enum: ["Cash", "Bkash", "Nagad", "Bank", "Other"],
        default: null
    },
    notes: {
        type: String,
        trim: true,
        minlength: [10, "Note must be at least 10 characters"],
        maxlength: [200, "Note cannot exceed 200 characters"],
        default: null
    }
}, { timestamps: true });

const TournamentModel = mongoose.model("Tournament", TournamentSchema);
export default TournamentModel;
