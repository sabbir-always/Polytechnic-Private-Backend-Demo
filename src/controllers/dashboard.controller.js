import StudentModel from "../models/students.model.js";
import PaymentModel from "../models/payment.model.js";
import SemesterModel from "../models/semester.model.js";

export const show = async (req, res) => {
    try {
        // ===== সময়ের হিসাব (টুডে, উইকলি, ইয়ারলি) =====
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        const last7Days = new Date();
        last7Days.setDate(last7Days.getDate() - 6);
        last7Days.setHours(0, 0, 0, 0);

        const now = new Date();
        const currentYear = now.getFullYear();
        const yearStart = new Date(`${currentYear}-01-01T00:00:00Z`);
        const yearEnd = new Date(`${currentYear}-12-31T23:59:59Z`);

        const [totalStudents, totalSemesters, nonPaidStudents, fullPaidStudents, totalStudentFeeAgg, totalCollectionAgg, totalDueAgg, todayCollectionAgg, weeklyAdmissions, weeklyPayments, monthlyRevenue] = await Promise.all([
            // basic counts
            StudentModel.countDocuments(),
            SemesterModel.countDocuments(),
            StudentModel.countDocuments({ semester_fee_paid: 0 }),
            StudentModel.countDocuments({ semester_current_due: 0 }),

            // totals
            StudentModel.aggregate([{ $group: { _id: null, total: { $sum: "$semester_fee" } } }]),
            PaymentModel.aggregate([{ $group: { _id: null, total: { $sum: "$payment" } } }]),
            StudentModel.aggregate([{ $group: { _id: null, total: { $sum: "$semester_current_due" } } }]),

            // today collection
            PaymentModel.aggregate([
                { $match: { createdAt: { $gte: startOfToday, $lte: endOfToday } } },
                { $group: { _id: null, total: { $sum: "$payment" } } }
            ]),

            // weekly admissions (last 7 days)
            StudentModel.aggregate([
                { $match: { createdAt: { $gte: last7Days } } },
                { $group: { _id: { $dateToString: { format: "%d-%m-%Y", date: "$createdAt" } }, total: { $sum: 1 } } },
                { $sort: { _id: 1 } }
            ]),

            // weekly payments (last 7 days)
            PaymentModel.aggregate([
                { $match: { createdAt: { $gte: last7Days } } },
                { $group: { _id: { $dateToString: { format: "%d-%m-%Y", date: "$createdAt" } }, total: { $sum: "$payment" } } },
                { $sort: { _id: 1 } }
            ]),

            // monthly revenue (current year)
            PaymentModel.aggregate([
                { $match: { createdAt: { $gte: yearStart, $lte: yearEnd } } },
                { $group: { _id: { $dateToString: { format: "%m-%Y", date: "$createdAt" } }, total: { $sum: "$payment" } } },
                { $sort: { _id: 1 } }
            ])
        ]);

        return res.status(200).json({
            success: true,
            message: "Dashboard Loaded Success",
            payload: {
                total_students: totalStudents || 0,
                total_semesters: totalSemesters || 0,
                total_students_fee: totalStudentFeeAgg[0]?.total || 0,
                total_collection: totalCollectionAgg[0]?.total || 0,
                total_current_due: totalDueAgg[0]?.total || 0,
                today_collection: todayCollectionAgg[0]?.total || 0,
                non_paid_students: nonPaidStudents || 0,
                full_paid_students: fullPaidStudents || 0,
                weekly_admissions: weeklyAdmissions,
                weekly_payments: weeklyPayments,
                monthly_revenue: monthlyRevenue
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};