
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application",
            required: true
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },
        round: {
            type: String,
            required: true,
            trim: true
        },
        interviewDate: {
            type: Date,
            required: true
        },
        interviewTime: {
            type: String,
            required: true
        },
        mode: {
            type: String,
            enum: ["Online", "Offline"],
            required: true
        },
        venue: {
            type: String,
            default: ""
        },
        meetingLink: {
            type: String,
            default: ""
        },
        instructions: {
            type: String,
            default: ""
        },
        status: {
            type: String,
            enum: ["Scheduled", "Completed", "Cancelled"],
            default: "Scheduled"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
