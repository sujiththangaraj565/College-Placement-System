
const Student = require("../models/Student");
const fs = require("fs");
const path = require("path");

const uploadDirectory = path.resolve(__dirname, "../uploads");

// ==================================
// 1. UPLOAD RESUME OR PROFILE PHOTO
// ==================================

const uploadStudentFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a file to upload"
            });
        }

        const student = await Student.findById(req.studentId);

        if (!student) {
            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                message: "Student not found"
            });
        }

        const filePath = `/uploads/${req.file.filename}`;

        if (req.file.fieldname === "resume") {
            student.resume = filePath;
        } else if (req.file.fieldname === "profilePhoto") {
            student.profilePhoto = filePath;
        }

        await student.save();

        res.status(200).json({
            message: "File uploaded successfully",
            fileType: req.file.fieldname,
            fileName: req.file.filename,
            filePath,
            student: {
                id: student._id,
                fullName: student.fullName,
                resume: student.resume,
                profilePhoto: student.profilePhoto
            }
        });

    } catch (error) {
        console.error(error);

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            message: "Server error during file upload"
        });
    }
};


// ==================================
// 2. DOWNLOAD STUDENT RESUME
// ==================================

const downloadStudentResume = async (req, res) => {
    try {
        const student = await Student.findById(req.studentId);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        if (!student.resume) {
            return res.status(404).json({
                message: "No resume uploaded"
            });
        }

        const fileName = path.basename(student.resume);

        if (
            student.resume !== `/uploads/${fileName}` ||
            fileName === "." ||
            fileName === ".."
        ) {
            return res.status(400).json({
                message: "Invalid resume file path"
            });
        }

        const filePath = path.join(uploadDirectory, fileName);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "Resume file not found"
            });
        }

        res.download(filePath, fileName);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error while downloading resume"
        });
    }
};


// ==================================
// EXPORT FUNCTIONS
// ==================================

module.exports = {
    uploadStudentFile,
    downloadStudentResume
};
