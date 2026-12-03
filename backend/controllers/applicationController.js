const mongoose = require("mongoose");
const Application = require("../models/Application");
const Job = require("../models/Job");
const Student = require("../models/Student");
const Notification = require("../models/Notification");

// 1. STUDENT APPLIES FOR A JOB
const applyForJob = async (req, res) => {
    try {
        const { jobId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({ message: "Invalid job ID" });
        }

        const student = await Student.findById(req.studentId);

        if (!student || student.accountStatus !== "Approved") {
            return res.status(403).json({
                message: "Your student account is not approved"
            });
        }

        const job = await Job.findById(jobId);

        if (!job || !job.isActive || job.applicationDeadline <= new Date()) {
            return res.status(404).json({ message: "Job is not available" });
        }

        if (!job.eligibleDepartments.includes(student.department)) {
            return res.status(400).json({
                message: "Your department is not eligible for this job"
            });
        }

        if (student.cgpa < job.minimumCGPA) {
            return res.status(400).json({
                message: "You do not meet the minimum CGPA requirement"
            });
        }

        if (student.arrears > job.maximumArrears) {
            return res.status(400).json({
                message: "You do not meet the arrears requirement"
            });
        }

        const existingApplication = await Application.findOne({
            student: req.studentId,
            job: jobId
        });

        if (existingApplication) {
            return res.status(409).json({
                message: "You have already applied for this job"
            });
        }

        const application = await Application.create({
            student: req.studentId,
            job: jobId,
            status: "Applied"
        });

        return res.status(201).json({
            message: "Job application submitted successfully",
            application
        });

    } catch (error) {
        console.error("APPLICATION ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already applied for this job"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid application details",
                error: error.message
            });
        }

        return res.status(500).json({
            message: "Server error while applying for job",
            error: error.message
        });
    }
};


// 2. STUDENT VIEWS OWN APPLICATIONS
const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            student: req.studentId
        })
            .populate("job")
            .sort({ appliedAt: -1 });

        return res.status(200).json({
            message: "Your applications fetched successfully",
            totalApplications: applications.length,
            applications
        });

    } catch (error) {
        console.error("MY APPLICATIONS ERROR:", error);

        return res.status(500).json({
            message: "Server error while fetching applications"
        });
    }
};


// 3. ADMIN VIEWS ALL APPLICATIONS
const getAllApplications = async (req, res) => {
    try {
        const applications = await Application.find()
            .populate("student", "-password")
            .populate("job")
            .sort({ appliedAt: -1 });

        return res.status(200).json({
            message: "Applications fetched successfully",
            totalApplications: applications.length,
            applications
        });

    } catch (error) {
        console.error("ALL APPLICATIONS ERROR:", error);

        return res.status(500).json({
            message: "Server error while fetching applications"
        });
    }
};


// 4. ADMIN UPDATES APPLICATION STATUS
const updateApplicationStatus = async (req, res) => {
    try {
        const allowedStatuses = [
            "Under Review",
            "Shortlisted",
            "Interview Scheduled",
            "Selected",
            "Rejected"
        ];

        const { status } = req.body;

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        const application = await Application.findByIdAndUpdate(
            req.params.id,
            { $set: { status } },
            { new: true, runValidators: true }
        ).populate("job");

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        // Create notification for the student
        await Notification.create({
            student: application.student,
            message: `Your application for ${application.job.jobRole} is now ${status}.`,
            type: "Application"
        });

        return res.status(200).json({
            message: "Application status updated successfully",
            application
        });

    } catch (error) {
        console.error("UPDATE APPLICATION ERROR:", error);

        return res.status(500).json({
            message: "Server error while updating application"
        });
    }
};


// 5. STUDENT WITHDRAWS APPLICATION
const withdrawApplication = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        const application = await Application.findOne({
            _id: req.params.id,
            student: req.studentId
        }).populate("job");

        if (!application || !application.job) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        if (application.job.applicationDeadline <= new Date()) {
            return res.status(400).json({
                message: "Application deadline has passed"
            });
        }

        if (
            ["Selected", "Rejected", "Withdrawn"].includes(application.status)
        ) {
            return res.status(400).json({
                message: "This application cannot be withdrawn"
            });
        }

        application.status = "Withdrawn";
        await application.save();

        return res.status(200).json({
            message: "Application withdrawn successfully",
            application
        });

    } catch (error) {
        console.error("WITHDRAW APPLICATION ERROR:", error);

        return res.status(500).json({
            message: "Server error while withdrawing application"
        });
    }
};


module.exports = {
    applyForJob,
    getMyApplications,
    getAllApplications,
    updateApplicationStatus,
    withdrawApplication
};