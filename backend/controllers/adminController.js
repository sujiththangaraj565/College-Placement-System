
const Admin = require("../models/Admin");
const Student = require("../models/Student");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Interview = require("../models/Interview");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// 1. ADMIN REGISTRATION
const registerAdmin = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const adminKey = req.headers["x-admin-registration-key"];

        if (
            !process.env.ADMIN_APPROVAL_KEY ||
            adminKey !== process.env.ADMIN_APPROVAL_KEY
        ) {
            return res.status(401).json({
                message: "Unauthorized admin registration"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingAdmin = await Admin.findOne({
            email: normalizedEmail
        });

        if (existingAdmin) {
            return res.status(400).json({
                message: "Admin already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await Admin.create({
            fullName,
            email: normalizedEmail,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Admin registered successfully",
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error during admin registration"
        });
    }
};


// 2. ADMIN LOGIN
const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter email and password"
            });
        }

        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Admin login successful",
            token,
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error during admin login"
        });
    }
};


// 3. ADMIN DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
    try {
        const [
            totalStudents,
            pendingApprovals,
            totalJobs,
            activeJobs,
            totalApplications,
            upcomingInterviews,
            selectedStudents,
            rejectedStudents,
            totalCompanies
        ] = await Promise.all([
            Student.countDocuments(),
            Student.countDocuments({ accountStatus: "Pending" }),
            Job.countDocuments(),
            Job.countDocuments({
                isActive: true,
                applicationDeadline: { $gt: new Date() }
            }),
            Application.countDocuments(),
            Interview.countDocuments({
                status: "Scheduled",
                interviewDate: { $gte: new Date() }
            }),
            Application.countDocuments({ status: "Selected" }),
            Application.countDocuments({ status: "Rejected" }),
            Job.distinct("companyName")
        ]);

        res.status(200).json({
            message: "Dashboard statistics fetched successfully",
            statistics: {
                totalStudents,
                pendingApprovals,
                totalCompanies: totalCompanies.length,
                totalJobs,
                activeJobs,
                totalApplications,
                upcomingInterviews,
                selectedStudents,
                rejectedStudents
            }
        });

    } catch (error) {
        console.error("DASHBOARD STATS ERROR:", error);

        res.status(500).json({
            message: "Error fetching dashboard statistics"
        });
    }
};


module.exports = {
    registerAdmin,
    loginAdmin,
    getDashboardStats
};
