
const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ==================================
// 1. STUDENT REGISTRATION
// ==================================

const registerStudent = async (req, res) => {
    try {
        const {
            fullName,
            registerNumber,
            department,
            yearOfStudy,
            collegeEmail,
            password,
            cgpa,
            arrears
        } = req.body;

        if (
            !fullName ||
            !registerNumber ||
            !department ||
            !yearOfStudy ||
            !collegeEmail ||
            !password
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const normalizedEmail = collegeEmail.toLowerCase().trim();

        const existingStudent = await Student.findOne({
            $or: [
                { collegeEmail: normalizedEmail },
                { registerNumber: registerNumber.trim() }
            ]
        });

        if (existingStudent) {
            return res.status(400).json({
                message: "Student already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const student = await Student.create({
            fullName,
            registerNumber: registerNumber.trim(),
            department,
            yearOfStudy,
            collegeEmail: normalizedEmail,
            password: hashedPassword,
            cgpa,
            arrears
        });

        res.status(201).json({
            message: "Registration successful. Waiting for admin approval.",
            student: {
                id: student._id,
                fullName: student.fullName,
                collegeEmail: student.collegeEmail,
                accountStatus: student.accountStatus
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error during registration"
        });
    }
};


// ==================================
// 2. STUDENT LOGIN
// ==================================

const loginStudent = async (req, res) => {
    try {
        const { collegeEmail, password } = req.body;

        if (!collegeEmail || !password) {
            return res.status(400).json({
                message: "Please enter email and password"
            });
        }

        const student = await Student.findOne({
            collegeEmail: collegeEmail.toLowerCase().trim()
        });

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            student.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (student.accountStatus !== "Approved") {
            return res.status(403).json({
                message: student.accountStatus === "Rejected"
                    ? "Your account registration was rejected"
                    : "Your account is waiting for admin approval"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: "JWT secret is not configured"
            });
        }

        const token = jwt.sign(
            { id: student._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            student: {
                id: student._id,
                fullName: student.fullName,
                collegeEmail: student.collegeEmail,
                accountStatus: student.accountStatus
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error during login"
        });
    }
};


// ==================================
// 3. ADMIN APPROVE OR REJECT STUDENT
// ==================================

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
            message: `Student account ${status} successfully`,
            student: {
                id: student._id,
                fullName: student.fullName,
                collegeEmail: student.collegeEmail,
                accountStatus: student.accountStatus
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error during approval"
        });
    }
};


// ==================================
// EXPORT ALL FUNCTIONS
// ==================================

module.exports = {
    registerStudent,
    loginStudent,
    updateStudentApproval
};
