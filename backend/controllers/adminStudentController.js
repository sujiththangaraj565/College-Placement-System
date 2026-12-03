
const Student = require("../models/Student");

// Get all students
const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "Students fetched successfully",
            totalStudents: students.length,
            students
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error while fetching students"
        });
    }
};

// Update student academic details
const updateStudentAcademics = async (req, res) => {
    try {
        const { cgpa, arrears, tenthPercentage, twelfthPercentage } = req.body;

        const fields = {
            cgpa,
            arrears,
            tenthPercentage,
            twelfthPercentage
        };

        for (const [key, value] of Object.entries(fields)) {
            if (value !== undefined) {
                const number = Number(value);

                if (!Number.isFinite(number) || number < 0) {
                    return res.status(400).json({
                        message: `Invalid value for ${key}`
                    });
                }

                if (
                    (key === "cgpa" && number > 10) ||
                    ((key === "tenthPercentage" || key === "twelfthPercentage") && number > 100) ||
                    (key === "arrears" && !Number.isInteger(number))
                ) {
                    return res.status(400).json({
                        message: `Invalid value for ${key}`
                    });
                }

                fields[key] = number;
            }
        }

        const updates = {};

        for (const [key, value] of Object.entries(fields)) {
            if (value !== undefined) {
                updates[key] = value;
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Please provide academic details to update"
            });
        }

        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Academic details updated successfully",
            student
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error while updating academic details"
        });
    }
};

// Approve or reject student registration
const updateStudentApproval = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected"
            });
        }

        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        student.accountStatus = status;
        await student.save();

        res.status(200).json({
            message: `Student ${status.toLowerCase()} successfully`,
            student: {
                _id: student._id,
                fullName: student.fullName,
                accountStatus: student.accountStatus
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error while updating student approval"
        });
    }
};

module.exports = {
    getAllStudents,
    updateStudentAcademics,
    updateStudentApproval
};
