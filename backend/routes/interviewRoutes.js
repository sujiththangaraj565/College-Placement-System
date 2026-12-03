
const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const studentAuth = require("../middleware/studentAuth");

const {
    scheduleInterview,
    getMyInterviews,
    getAllInterviews,
    updateInterviewStatus
} = require("../controllers/interviewController");

// Admin routes
router.post("/", adminAuth, scheduleInterview);
router.get("/admin/all", adminAuth, getAllInterviews);
router.put("/:id/status", adminAuth, updateInterviewStatus);

// Student route
router.get("/my-interviews", studentAuth, getMyInterviews);

module.exports = router;
