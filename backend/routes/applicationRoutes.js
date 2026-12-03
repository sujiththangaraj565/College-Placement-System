
const express = require("express");
const router = express.Router();

const studentAuth = require("../middleware/studentAuth");
const adminAuth = require("../middleware/adminAuth");

const {
    applyForJob,
    getMyApplications,
    getAllApplications,
    updateApplicationStatus,
    withdrawApplication
} = require("../controllers/applicationController");

// Student routes
router.post("/apply", studentAuth, applyForJob);
router.get("/my-applications", studentAuth, getMyApplications);
router.put("/:id/withdraw", studentAuth, withdrawApplication);

// Admin routes
router.get("/admin/all", adminAuth, getAllApplications);
router.put("/:id/status", adminAuth, updateApplicationStatus);

module.exports = router;
