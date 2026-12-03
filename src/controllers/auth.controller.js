import mongoose from "mongoose";
import bcrypt from "bcryptjs"
import dotenv from 'dotenv';
import AuthModel from "../models/auth.model.js";
import { createFormattedDate } from "../utils/common.utils.js";
import { createPagination } from "../utils/pagination.utils.js";
import { createJSONWebToken } from "../validations/token.validation.js";
import { auth_change_password_schema, auth_create_schema, auth_signin_schema, auth_update_schema } from "../validations/joi.schema.validation.js";
dotenv.config();

export const create = async (req, res) => {
    try {
        const { first_name, last_name, phone, email, password } = req.body;
        const { error } = auth_create_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        const [isExistedPhone, isExistedEmail] = await Promise.all([
            AuthModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, 'i') } }),
            AuthModel.exists({ email: { $regex: new RegExp(`^${email.trim()}$`, 'i') } })
        ])

        if (isExistedPhone) { return res.status(409).json({ success: false, message: "Phone already exists. try another." }) };
        if (isExistedEmail) { return res.status(409).json({ success: false, message: "Email already exists. try another." }) };

        const result = await new AuthModel({
            date_and_time_format: createFormattedDate(Date.now()),
            first_name: first_name,
            last_name: last_name,
            full_name: first_name + ' ' + last_name,
            phone: phone,
            email: email.toLowerCase(),
            password: password
        }).save();

        if (result) {
            return res.status(201).json({
                success: true,
                message: 'Users Register Success',
                payload: result
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const show = async (req, res) => {
    try {
        const search = req.query.search || "";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const { from_date = "", to_date = "", role = "", status = "" } = req.query;

        // Add search filter
        const searchQuery = new RegExp('.*' + search + '.*', 'i');
        const dataFilter = { $or: [{ full_name: { $regex: searchQuery } }, { email: { $regex: searchQuery } }, { phone: { $regex: searchQuery } }] }

        // role and status filter
        if (role && ["admin", "manager", "users"].includes(role)) { dataFilter.role = role };
        if (status !== "") { dataFilter.isActive = status === "true" };

        // Date and time filter
        if (from_date || to_date) {
            dataFilter.date_and_time = {};
            if (from_date) { dataFilter.date_and_time.$gte = new Date(from_date) }
            if (to_date) { dataFilter.date_and_time.$lte = new Date(to_date) }
        }

        const [result, count] = await Promise.all([
            AuthModel.find(dataFilter).select("-password").sort({ createdAt: -1 }).limit(limit).skip((page - 1) * limit).lean(),
            AuthModel.countDocuments(dataFilter)
        ]);

        // Check not found
        if (result.length === 0) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Users Show Success',
                pagination: createPagination(page, limit, count),
                payload: result,
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message || 'Internal Server Error'
        });
    }
}

export const single = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const result = await AuthModel.findById(id).select("-password").lean();

        if (!result) {
            return res.status(200).json({ success: false, message: "No Data Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Users Show Success',
                payload: result
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const update = async (req, res) => {
    try {
        const { id } = req.params
        const { first_name, last_name, phone, email } = req.body;

        // === Basic field validation ===
        const { error } = auth_update_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === find items ===
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }

        const [isUsers, isExistedPhone, isExistedEmail] = await Promise.all([
            AuthModel.findById(id).lean(),
            AuthModel.exists({ phone: { $regex: new RegExp(`^${phone.trim()}$`, "i") }, _id: { $ne: id } }),
            AuthModel.exists({ email: { $regex: new RegExp(`^${email.trim()}$`, "i") }, _id: { $ne: id } })
        ]);

        if (!isUsers) { return res.status(404).json({ success: false, message: "Not Found By ID" }) }
        if (isExistedPhone) { return res.status(400).json({ success: false, message: "Phone already exists. Try another." }) }
        if (isExistedEmail) { return res.status(400).json({ success: false, message: "Email already exists. Try another." }) }

        const result = await AuthModel.findByIdAndUpdate(id, {
            date_and_time_format: createFormattedDate(Date.now()),
            first_name: first_name,
            last_name: last_name,
            full_name: first_name + ' ' + last_name,
            phone: phone,
            email: email.toLowerCase(),
        }, { new: true })

        if (result) {
            return res.status(200).json({
                success: true,
                message: 'Users Update Success',
                payload: result
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const destroy = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }

        // === find items ===
        const isUsers = await AuthModel.findById(id).lean();
        if (!isUsers) { return res.status(404).json({ success: false, message: "Item Not Found" }) }

        const result = await AuthModel.findByIdAndDelete(id);
        if (!result) {
            return res.status(200).json({ success: false, message: "Data Not Found" });
        } else {
            return res.status(200).json({
                success: true,
                message: 'Users Destroy Success',
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const signin = async (req, res) => {
    try {
        const { users, password } = req.body
        const { error } = auth_signin_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) { return res.status(400).json({ success: false, message: error.details[0].message }) }

        // === exist users ===
        const isExistedUsers = await AuthModel.findOne({ $or: [{ email: { $regex: new RegExp(`^${users.trim()}$`, "i") } }, { phone: { $regex: new RegExp(`^${users.trim()}$`, "i") } }] }).lean();
        if (!isExistedUsers) { return res.status(401).json({ success: false, message: "Invalid credentials. Try again." }) }

        // === check if user is active ===
        if (!isExistedUsers.isActive) {
            return res.status(403).json({ success: false, message: "Your account is deactivated. Please contact support." });
        }

        // === password check ===
        const isMatchPassword = await bcrypt.compare(password, isExistedUsers.password);
        if (!isMatchPassword) { return res.status(401).json({ success: false, message: "Invalid credentials. Try again." }) }

        // === create token ===
        const createToken = createJSONWebToken({ _id: isExistedUsers._id }, process.env.JWT_SECRET_KEY, "1h");
        return res.status(200).json({ success: true, message: "Login successful", payload: { token: createToken } });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
}

export const change_password = async (req, res) => {
    try {
        const id = req.auth._id;
        const { old_password, new_password } = req.body;

        // === Validate input ===
        const { error } = auth_change_password_schema.validate(req.body, { errors: { wrap: { label: "" } } });
        if (error) return res.status(400).json({ success: false, message: error.details[0].message });

        // === Check if user exists ===
        if (!mongoose.Types.ObjectId.isValid(id)) { return res.status(400).json({ success: false, message: "Invalid ID Format" }) }
        const isUsers = await AuthModel.findById(id).lean();
        if (!isUsers) return res.status(404).json({ success: false, message: "User not found" });

        // === Verify old password ===
        const isPasswordMatch = await bcrypt.compare(old_password, isUsers.password);
        if (!isPasswordMatch) return res.status(401).json({ success: false, message: "Old password is incorrect" });
        const result = await AuthModel.findByIdAndUpdate(id, { password: new_password }, { new: true })

        if (result) {
            return res.status(200).json({
                success: true,
                message: 'Password Change Success',
                payload: result
            });
        }

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Internal Server Error'
        });
    }
};