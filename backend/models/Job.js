
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: true,
            trim: true
        },
        companyLogo: {
            type: String,
            default: ""
        },
        jobRole: {
            type: String,
            required: true,
            trim: true
        },
        jobDescription: {
            type: String,
            required: true
        },
        salary: {
            type: Number,
            default: 0
        },
        location: {
            type: String,
            required: true
        },
        jobType: {
            type: String,
            enum: ["Full-time", "Internship", "Part-time"],
            default: "Full-time"
        },
        eligibleDepartments: {
            type: [String],
            required: true
        },
        minimumCGPA: {
            type: Number,
            default: 0,
            min: 0,
            max: 10
        },
        maximumArrears: {
            type: Number,
            default: 0,
            min: 0
        },
        applicationDeadline: {
            type: Date,
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
