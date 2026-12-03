
const Job = require("../models/Job");
const Student = require("../models/Student");
const Notification = require("../models/Notification");

// Create a new job (Admin)
const createJob = async (req, res) => {
    try {
        const {
            companyName,
            companyLogo,
            jobRole,
            jobDescription,
            salary,
            location,
            jobType,
            eligibleDepartments,
            minimumCGPA,
            maximumArrears,
            applicationDeadline
        } = req.body;

        if (
            !companyName ||
            !jobRole ||
            !jobDescription ||
            !location ||
            !applicationDeadline ||
            !Array.isArray(eligibleDepartments) ||
            eligibleDepartments.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all required job details"
            });
        }

        const deadline = new Date(applicationDeadline);

        if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
            return res.status(400).json({
                message: "Application deadline must be a future date"
            });
        }

        const job = await Job.create({
            companyName,
            companyLogo,
            jobRole,
            jobDescription,
            salary,
            location,
            jobType,
            eligibleDepartments,
            minimumCGPA,
            maximumArrears,
            applicationDeadline: deadline
        });

        // Notify all approved students
        const students = await Student.find({
            accountStatus: "Approved"
        }).select("_id");

        if (students.length > 0) {
            await Notification.insertMany(
                students.map((student) => ({
                    student: student._id,
                    message: `New job opportunity: ${jobRole} at ${companyName}`,
                    type: "Job"
                }))
            );
        }

        res.status(201).json({
            message: "Job created successfully",
            job
        });

    } catch (error) {
        console.error("CREATE JOB ERROR:", error);
        res.status(500).json({
            message: "Server error while creating job"
        });
    }
};


// Get all jobs (Admin)
const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find().sort({ createdAt: -1 });

        res.status(200).json({
            message: "Jobs fetched successfully",
            totalJobs: jobs.length,
            jobs
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error while fetching jobs"
        });
    }
};


// Get active jobs (Students)
const getActiveJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            isActive: true,
            applicationDeadline: { $gt: new Date() }
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Available jobs fetched successfully",
            totalJobs: jobs.length,
            jobs
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error while fetching available jobs"
        });
    }
};


// Update job (Admin)
const updateJob = async (req, res) => {
    try {
        const job = await Job.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({
            message: "Job updated successfully",
            job
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error while updating job"
        });
    }
};


// Delete job (Admin)
const deleteJob = async (req, res) => {
    try {
        const job = await Job.findByIdAndDelete(req.params.id);

        if (!job) {
            return res.status(404).json({
                message: "Job not found"
            });
        }

        res.status(200).json({
            message: "Job deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server error while deleting job"
        });
    }
};


module.exports = {
    createJob,
    getAllJobs,
    getActiveJobs,
    updateJob,
    deleteJob
};
