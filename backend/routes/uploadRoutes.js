
const express = require("express");

const router = express.Router();

const upload = require("../middleware/uploadMiddleware");
const studentAuth = require("../middleware/studentAuth");

const {
    uploadStudentFile,
    downloadStudentResume
} = require("../controllers/uploadController");

// Upload Resume PDF
router.post(
    "/resume",
    studentAuth,
    upload.single("resume"),
    uploadStudentFile
);

// Upload Profile Photo
router.post(
    "/profile-photo",
    studentAuth,
    upload.single("profilePhoto"),
    uploadStudentFile
);

// Secure Resume Download
router.get(
    "/resume",
    studentAuth,
    downloadStudentResume
);

module.exports = router;
