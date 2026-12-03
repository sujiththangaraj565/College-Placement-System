
const express = require("express");
const router = express.Router();

const {
    registerAdmin,
    loginAdmin,
    getDashboardStats
} = require("../controllers/adminController");

const {
    getAllStudents,
    updateStudentAcademics,
    updateStudentApproval
} = require("../controllers/adminStudentController");

const adminAuth = require("../middleware/adminAuth");

// Admin registration and login
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Dashboard statistics
router.get("/dashboard-stats", adminAuth, getDashboardStats);

// Student management
router.get("/students", adminAuth, getAllStudents);

router.put(
    "/students/:id/academics",
    adminAuth,
    updateStudentAcademics
);

// Approve or reject student
router.put(
    "/students/:id/approval",
    adminAuth,
    updateStudentApproval
);

module.exports = router;
