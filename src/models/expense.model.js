import mongoose from "mongoose";

const ExpenseSchema = new mongoose.Schema({
    date_and_time: {
        type: Date,
        default: Date.now
    },
    date_and_time_format: {
        type: String,
        default: null
    },
    expense_name: {
        type: String,
        trim: true,
        required: [true, "Expense name is required"],
        minlength: [3, "Expense name must be at least 3 characters"],
        maxlength: [100, "Expense name cannot exceed 100 characters"]
    },
    expense_type: {
        type: String,
        trim: true,
        required: [true, "Expense type is required"],
        enum: ["personal_expense", "give_loan", "take_loan", "others"]
    },
    amount: {
        type: Number,
        trim: true,
        required: [true, "Expense amount is required"],
    },
    notes: {
        type: String,
        trim: true,
        maxlength: [500, "Notes cannot exceed 200 characters"],
        default: null
    }
}, { timestamps: true });

const ExpenseModel = mongoose.model("Expense", ExpenseSchema);
export default ExpenseModel;
