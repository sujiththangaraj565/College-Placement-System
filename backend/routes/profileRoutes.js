
const express = require("express");
const router = express.Router();

const {
    getStudentProfile,
    updateStudentProfile,
    uploadResume
} = require("../controllers/profileController");

const studentAuth = require("../middleware/studentAuth");
const upload = require("../middleware/upload");

// Get Student Profile
router.get("/", studentAuth, getStudentProfile);

// Update Student Profile
router.put("/", studentAuth, updateStudentProfile);

// Upload Student Resume
router.post(
    "/upload-resume",
    studentAuth,
    upload.single("resume"),
    uploadResume
);

module.exports = router;
