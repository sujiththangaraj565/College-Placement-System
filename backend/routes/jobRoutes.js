
const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const studentAuth = require("../middleware/studentAuth");

const {
    createJob,
    getAllJobs,
    getActiveJobs,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

// Admin routes
router.post("/", adminAuth, createJob);
router.get("/admin/all", adminAuth, getAllJobs);
router.put("/:id", adminAuth, updateJob);
router.delete("/:id", adminAuth, deleteJob);

// Student route
router.get("/", studentAuth, getActiveJobs);

module.exports = router;
