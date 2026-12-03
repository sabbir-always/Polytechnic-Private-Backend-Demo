import Joi from 'joi';

export const auth_create_schema = Joi.object({
    first_name: Joi.string().trim().min(3).max(15).required(),
    last_name: Joi.string().trim().min(3).max(15).required(),
    phone: Joi.string().trim().min(11).max(11).required(),
    email: Joi.string().email({ tlds: { allow: true } }).trim().min(8).max(50).lowercase().required(),
    password: Joi.string().min(8).max(15).required().messages({ "string.min": "Password must be at least 8 characters long", "any.required": "Password is required" }),
    confirm_password: Joi.string().valid(Joi.ref('password')).required().messages({ "any.only": "Confirm password must match password", "any.required": "Confirm password is required" })
})

export const auth_update_schema = Joi.object({
    first_name: Joi.string().trim().min(3).max(15).required(),
    last_name: Joi.string().trim().min(3).max(15).required(),
    phone: Joi.string().trim().min(11).max(11).required(),
    email: Joi.string().email({ tlds: { allow: true } }).trim().min(8).max(50).lowercase().required(),
})

export const auth_change_password_schema = Joi.object({
    old_password: Joi.string().required(),
    new_password: Joi.string().min(8).max(15).required().messages({ "string.min": "New password must be at least 8 characters long", "any.required": "New password is required" }),
    confirm_password: Joi.string().valid(Joi.ref('new_password')).required().messages({ "any.only": "Confirm password must match new password", "any.required": "Confirm new password is required" })
});

export const auth_signin_schema = Joi.object({
    users: Joi.string().trim().required(),
    password: Joi.string().trim().required(),
})

export const semester_schema = Joi.object({
    semester_name: Joi.string().trim().min(3).max(30).required()
})

export const department_schema = Joi.object({
    department_name: Joi.string().trim().min(3).max(30).required()
})

export const section_schema = Joi.object({
    section_name: Joi.string().trim().min(3).max(50).required(),
    class_time: Joi.string().trim().required()
})

export const teacher_schema = Joi.object({
    first_name: Joi.string().trim().min(3).max(15).required(),
    last_name: Joi.string().trim().min(3).max(15).required(),
    phone: Joi.string().trim().min(11).max(11).required(),
    email: Joi.string().email().trim().min(8).lowercase().optional().empty("").allow(null),
    department_id: Joi.string().trim().required(),
    blood_group: Joi.string().valid("A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-").optional().empty("").allow(null),
    religion: Joi.string().valid("Islam", "Hindu", "Christian", "Buddhism", "Other").optional().empty("").allow(null)
})

export const students_schema = Joi.object({
    date_and_time: Joi.date().required(),
    first_name: Joi.string().trim().min(3).max(15).required(),
    last_name: Joi.string().trim().min(3).max(15).required(),
    phone: Joi.string().trim().min(11).max(11).required(),
    semester_id: Joi.string().trim().required(),
    section_id: Joi.string().trim().required(),
    department_id: Joi.string().trim().required(),
    semester_fee: Joi.number().min(0).required(),
    institute_name: Joi.string().trim().min(3).max(50).optional().empty("").allow(null),
    blood_group: Joi.string().valid("A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-").optional().empty("").allow(null),
    gender: Joi.string().valid("Male", "Female", "Other").optional().empty("").allow(null),
    religion: Joi.string().valid("Islam", "Hindu", "Christian", "Buddhism", "Other").optional().empty("").allow(null),
    guardian_name: Joi.string().trim().min(3).max(15).optional().empty("").allow(null),
    guardian_phone: Joi.string().trim().min(11).max(11).optional().empty("").allow(null),
    guardian_relation_ship: Joi.string().valid("Father", "Mother", "Brother", "Sister", "Uncle", "Others").optional().empty("").allow(null),
    address: Joi.string().trim().min(10).max(100).optional().empty("").allow(null),
    notes: Joi.string().trim().min(0).max(100).optional().empty("").allow(null),
})

export const payment_schema = Joi.object({
    date_and_time: Joi.date().required(),
    student_id: Joi.string().required(),
    payment: Joi.number().required().min(0),
    payment_method: Joi.string().valid("Cash", "Bkash", "Nagad", "Bank", "Other").required()
});

export const class_notes = Joi.object({
    date_and_time: Joi.date().required(),
    semester_id: Joi.string().trim().required(),
    section_id: Joi.string().trim().required(),
    subject_name: Joi.string().trim().min(3).max(30).required(),
    chapter_name: Joi.string().trim().min(3).max(30).required(),
    chapter_notes: Joi.string().trim().min(10).max(500).required()
})

export const routine_schema = Joi.object({
    routine_name: Joi.string().trim().min(3).max(30).required(),
    semester_id: Joi.string().trim().required(),
    section_id: Joi.string().trim().required(),
})

export const create_class_in_routine_schema = Joi.object({
    routine_id: Joi.string().trim().required(),
    class_days: Joi.string().valid("saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday").required(),
    class_period: Joi.string().valid("1st_period", "2nd_period", "3rd_period", "4th_period").required(),
    subject_name: Joi.string().trim().min(3).max(30).required(),
    class_time: Joi.string().trim().min(3).max(30).required(),
    teacher_id: Joi.string().trim().required()
})

export const expense_schema = Joi.object({
    date_and_time: Joi.date().required(),
    expense_name: Joi.string().trim().min(3).max(100).required(),
    expense_type: Joi.string().valid("personal_expense", "give_loan", "take_loan", "shop_due", "others").required(),
    amount: Joi.number().min(0).required(),
    notes: Joi.string().trim().max(200).optional().empty("").allow(null)
});

export const tournament_schema = Joi.object({
    date_and_time: Joi.date().optional().empty("").allow(null),
    name: Joi.string().trim().min(3).max(30).required(),
    phone: Joi.string().trim().min(11).max(11).required(),
    institute_name: Joi.string().trim().min(3).max(50).required(),
    semester_name: Joi.string().valid("1st_Semester", "2nd_Semester", "3rd_Semester", "4th_Semester", "5th_Semester", "6th_Semester", "7th_Semester", "8th_Semester").required(),
    department_name: Joi.string().trim().min(3).max(20).required(),
    gender: Joi.string().valid("Male", "Female", "Other").required(),
    jersey_name: Joi.string().trim().min(3).max(20).required(),
    jersey_number: Joi.string().trim().min(1).max(3).required(),
    jersey_size: Joi.string().valid("S", "M", "L", "XL", "XXL", "XXXL").required(),
    payment_amount: Joi.number().min(0).optional().empty("").allow(null),
    payment_method: Joi.string().valid("Cash", "Bkash", "Nagad", "Bank", "Other").optional().empty("").allow(null),
    notes: Joi.string().trim().min(10).max(200).optional().empty("").allow(null)
});