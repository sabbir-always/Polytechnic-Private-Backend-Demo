import express from "express";
import * as auth_controller from "../controllers/auth.controller.js";
import * as teacher_controller from "../controllers/teacher.controller.js";
import * as semester_controller from "../controllers/semester.controller.js";
import * as section_controller from "../controllers/section.controller.js";
import * as students_controller from "../controllers/students.controller.js";
import * as payment_controller from "../controllers/payment.controller.js";
import * as dashboard_controller from "../controllers/dashboard.controller.js";
import * as department_controller from "../controllers/department.controller.js";
import * as routine_controller from "../controllers/routine.controller.js";
import * as classnotes_controller from "../controllers/class_notes.controller.js";
import * as expense_controller from "../controllers/expense.controller.js";
import * as tournament_controller from "../controllers/tournament.controller.js";
import { isSignin } from "../middlewares/auth.middleware.js";
const routes = express.Router();

// Public routes || http://localhost:8000/api/v1/academy/auth/signin
routes.post("/academy/auth/users/create", isSignin, auth_controller.create) // remove isSignin for create users
routes.get("/academy/auth/users/show", isSignin, auth_controller.show)
routes.get("/academy/auth/users/indv/:id", isSignin, auth_controller.single)
routes.put("/academy/auth/users/update/:id", isSignin, auth_controller.update)
routes.delete("/academy/auth/users/delete/:id", isSignin, auth_controller.destroy)
routes.post("/academy/auth/users/signin", auth_controller.signin)
routes.put("/academy/auth/users/change-password", isSignin, auth_controller.change_password)

// Private routes || /api/v1/academy/teachers
routes.post("/academy/teacher/create", isSignin, teacher_controller.create)
routes.get("/academy/teacher/show", isSignin, teacher_controller.show)
routes.get("/academy/teacher/indv/:id", isSignin, teacher_controller.single)
routes.put("/academy/teacher/update/:id", isSignin, teacher_controller.update)
routes.delete("/academy/teacher/delete/:id", isSignin, teacher_controller.destroy)

// Private routes || /api/v1/academy/departments
routes.post("/academy/department/create", isSignin, department_controller.create)
routes.get("/academy/department/show", isSignin, department_controller.show)
routes.get("/academy/department/indv/:id", isSignin, department_controller.single)
routes.put("/academy/department/update/:id", isSignin, department_controller.update)
routes.delete("/academy/department/delete/:id", isSignin, department_controller.destroy)

// Private routes || /api/v1/academy/semesters
routes.post("/academy/semester/create", isSignin, semester_controller.create)
routes.get("/academy/semester/show", isSignin, semester_controller.show)
routes.get("/academy/semester/indv/:id", isSignin, semester_controller.single)
routes.put("/academy/semester/update/:id", isSignin, semester_controller.update)
routes.delete("/academy/semester/delete/:id", isSignin, semester_controller.destroy)

// Private routes || /api/v1/academy/sections
routes.post("/academy/section/create", isSignin, section_controller.create)
routes.get("/academy/section/show", isSignin, section_controller.show)
routes.get("/academy/section/indv/:id", isSignin, section_controller.single)
routes.put("/academy/section/update/:id", isSignin, section_controller.update)
routes.delete("/academy/section/delete/:id", isSignin, section_controller.destroy)

// Private routes || /api/v1/academy/students
routes.post("/academy/student/create", isSignin, students_controller.create)
routes.get("/academy/student/show", isSignin, students_controller.show)
routes.get("/academy/semester/current-due", isSignin, students_controller.show_semester_current_due)
routes.get("/academy/student/indv/:id", isSignin, students_controller.single)
routes.put("/academy/student/update/:id", isSignin, students_controller.update)
routes.delete("/academy/student/delete/:id", isSignin, students_controller.destroy)

// Private routes || /api/v1/student/payments
routes.post("/student/payment/create", isSignin, payment_controller.create)
routes.get("/student/payment/show", isSignin, payment_controller.show)
routes.get("/student/payment/indv/:id", isSignin, payment_controller.single)
routes.put("/student/payment/update/:id", isSignin, payment_controller.update)
routes.delete("/student/payment/delete/:id", isSignin, payment_controller.destroy)

// Private routes || /api/v1/academy/classnotes/create
routes.post("/academy/classnotes/create", isSignin, classnotes_controller.create)
routes.get("/academy/classnotes/show", isSignin, classnotes_controller.show)
routes.get("/academy/classnotes/indv/:id", isSignin, classnotes_controller.single)
routes.put("/academy/classnotes/update/:id", isSignin, classnotes_controller.update)
routes.delete("/academy/classnotes/delete/:id", isSignin, classnotes_controller.destroy)

// Private routes || /api/v1/academy/semester/routine
routes.post("/academy/routine/create", isSignin, routine_controller.create)
routes.get("/academy/routine/show", isSignin, routine_controller.show)
routes.get("/academy/routine/indv/:id", isSignin, routine_controller.single)
routes.put("/academy/routine/update/:id", isSignin, routine_controller.update)
routes.delete("/academy/routine/delete/:id", isSignin, routine_controller.destroy)

// Private routes || /api/v1/academy/semester/routine/class
routes.post("/academy/routine/class/create", isSignin, routine_controller.create_class)
routes.delete("/academy/routine/class/delete/:id", isSignin, routine_controller.destroy_class)

// Private routes || /api/v1/academy/expense/show
routes.post("/academy/expense/create", isSignin, expense_controller.create)
routes.get("/academy/expense/show", isSignin, expense_controller.show)
routes.get("/academy/expense/indv/:id", isSignin, expense_controller.single)
routes.put("/academy/expense/update/:id", isSignin, expense_controller.update)
routes.delete("/academy/expense/delete/:id", isSignin, expense_controller.destroy)

// Private routes || /api/v1/academy/tournament/show
routes.post("/academy/tournament/public/create", tournament_controller.create)
routes.post("/academy/tournament/create", isSignin, tournament_controller.create)
routes.get("/academy/tournament/show", tournament_controller.show)
routes.get("/academy/tournament/indv/:id", isSignin, tournament_controller.single)
routes.put("/academy/tournament/update/:id", tournament_controller.update)
routes.delete("/academy/tournament/delete/:id", isSignin, tournament_controller.destroy)

// Private routes || /api/v1/academy/dashboard
routes.get("/academy/dashboard", isSignin, dashboard_controller.show)

export default routes;