const express = require("express");

const router = express.Router();

const {
    registerStudent,
    loginStudent,
    updateStudentApproval
} = require("../controllers/studentController");

const adminAuth = require("../middleware/adminAuth");

// Student Registration
router.post("/register", registerStudent);

// Student Login
router.post("/login", loginStudent);

// Admin Approve or Reject Student
router.put("/:id/approval", adminAuth, updateStudentApproval);

module.exports = router;