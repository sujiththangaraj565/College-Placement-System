
const Student = require("../models/Student");

// ==================================
// 1. GET STUDENT PROFILE
// ==================================

const getStudentProfile = async (req, res) => {
    try {
        const student = await Student.findById(req.studentId).select("-password");

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student profile fetched successfully",
            student
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error while fetching profile"
        });
    }
};


// ==================================
// 2. UPDATE STUDENT PROFILE
// ==================================

const updateStudentProfile = async (req, res) => {
    try {
        const {
            phoneNumber,
            profilePhoto,
            resume,
            technicalSkills,
            projects,
            certifications,
            linkedInUrl,
            githubUrl,
            address
        } = req.body;

        const updatedStudent = await Student.findByIdAndUpdate(
            req.studentId,
            {
                $set: {
                    phoneNumber,
                    profilePhoto,
                    resume,
                    technicalSkills,
                    projects,
                    certifications,
                    linkedInUrl,
                    githubUrl,
                    address
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student profile updated successfully",
            student: updatedStudent
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error while updating profile"
        });
    }
};


// ==================================
// 3. UPLOAD STUDENT RESUME
// ==================================

const uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a PDF resume."
            });
        }

        const resumePath = `/uploads/resumes/${req.file.filename}`;

        const student = await Student.findByIdAndUpdate(
            req.studentId,
            {
                $set: {
                    resume: resumePath
                }
            },
            {
                new: true
            }
        ).select("-password");

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Resume uploaded successfully",
            resume: resumePath,
            student
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Resume upload failed."
        });
    }
};


// ==================================
// EXPORT FUNCTIONS
// ==================================

module.exports = {
    getStudentProfile,
    updateStudentProfile,
    uploadResume
};
