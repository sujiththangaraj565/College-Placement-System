
const Interview = require("../models/Interview");
const Application = require("../models/Application");
const Notification = require("../models/Notification");

// 1. ADMIN SCHEDULES AN INTERVIEW
const scheduleInterview = async (req, res) => {
    try {
        const {
            applicationId,
            round,
            interviewDate,
            interviewTime,
            mode,
            venue,
            meetingLink,
            instructions
        } = req.body;

        if (
            !applicationId ||
            !round ||
            !interviewDate ||
            !interviewTime ||
            !mode
        ) {
            return res.status(400).json({
                message: "Please provide all required interview details"
            });
        }

        const application = await Application.findById(applicationId);

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        if (!["Shortlisted", "Interview Scheduled"].includes(application.status)) {
            return res.status(400).json({
                message: "Only shortlisted students can be scheduled for an interview"
            });
        }

        const date = new Date(interviewDate);

        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            return res.status(400).json({
                message: "Interview date must be in the future"
            });
        }

        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(interviewTime)) {
            return res.status(400).json({
                message: "Interview time must use HH:mm format"
            });
        }

        if (!["Online", "Offline"].includes(mode)) {
            return res.status(400).json({
                message: "Invalid interview mode"
            });
        }

        if (mode === "Online" && !meetingLink) {
            return res.status(400).json({
                message: "Meeting link is required for online interviews"
            });
        }

        if (mode === "Offline" && !venue) {
            return res.status(400).json({
                message: "Venue is required for offline interviews"
            });
        }

        const interview = await Interview.create({
            application: application._id,
            student: application.student,
            job: application.job,
            round,
            interviewDate: date,
            interviewTime,
            mode,
            venue,
            meetingLink,
            instructions
        });

        application.status = "Interview Scheduled";
        await application.save();

        // Notify student
        await Notification.create({
            student: application.student,
            message: `Your ${round} is scheduled for ${interviewDate} at ${interviewTime}.`,
            type: "Interview"
        });

        res.status(201).json({
            message: "Interview scheduled successfully",
            interview
        });

    } catch (error) {
        console.error("SCHEDULE INTERVIEW ERROR:", error);

        res.status(500).json({
            message: "Server error while scheduling interview"
        });
    }
};


// 2. STUDENT VIEWS OWN INTERVIEWS
const getMyInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({
            student: req.studentId
        })
            .populate("job")
            .populate("application")
            .sort({ interviewDate: 1 });

        res.status(200).json({
            message: "Interviews fetched successfully",
            totalInterviews: interviews.length,
            interviews
        });

    } catch (error) {
        console.error("FETCH INTERVIEWS ERROR:", error);

        res.status(500).json({
            message: "Server error while fetching interviews"
        });
    }
};


// 3. ADMIN VIEWS ALL INTERVIEWS
const getAllInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find()
            .populate("student", "-password")
            .populate("job")
            .populate("application")
            .sort({ interviewDate: 1 });

        res.status(200).json({
            message: "All interviews fetched successfully",
            totalInterviews: interviews.length,
            interviews
        });

    } catch (error) {
        console.error("FETCH ALL INTERVIEWS ERROR:", error);

        res.status(500).json({
            message: "Server error while fetching interviews"
        });
    }
};


// 4. ADMIN UPDATES INTERVIEW STATUS
const updateInterviewStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Scheduled",
            "Completed",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid interview status"
            });
        }

        const interview = await Interview.findByIdAndUpdate(
            req.params.id,
            { $set: { status } },
            { new: true, runValidators: true }
        );

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        res.status(200).json({
            message: "Interview status updated successfully",
            interview
        });

    } catch (error) {
        console.error("UPDATE INTERVIEW ERROR:", error);

        res.status(500).json({
            message: "Server error while updating interview"
        });
    }
};


module.exports = {
    scheduleInterview,
    getMyInterviews,
    getAllInterviews,
    updateInterviewStatus
};
