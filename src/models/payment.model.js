import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema({
    date_and_time: {
        type: Date,
        default: Date.now
    },
    date_and_time_format: {
        type: String,
        default: null
    },
    student_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Students",
        required: [true, "Student ID is required"],
    },
    payment: {
        type: Number,
        trim: true,
        required: [true, "Payment is required"],
    },
    payment_method: {
        type: String,
        required: [true, "Payment is required"],
        enum: ["Cash", "Bkash", "Nagad", "Bank", "Other"],
    },
    current_due: {
        type: Number,
        trim: true,
        default: 0
    },
    status: {
        type: String,
        trim: true,
        enum: ["active", "inactive", "delete"],
        default: "active"
    }
}, { timestamps: true });

const PaymentModel = mongoose.model("Payment", PaymentSchema);
export default PaymentModel;
