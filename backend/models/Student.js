
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        // Basic Student Details
        fullName: {
            type: String,
            required: true,
            trim: true
        },

        registerNumber: {
            type: String,
            required: true,
            unique: true
        },

        department: {
            type: String,
            required: true
        },

        yearOfStudy: {
            type: String,
            required: true
        },

        collegeEmail: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },

        password: {
            type: String,
            required: true
        },

        // Academic Details (Admin Controlled)
        cgpa: {
            type: Number,
            default: 0
        },

        arrears: {
            type: Number,
            default: 0
        },

        tenthPercentage: {
            type: Number,
            default: 0
        },

        twelfthPercentage: {
            type: Number,
            default: 0
        },

        // Student Profile Details
        phoneNumber: {
            type: String,
            default: ""
        },

        profilePhoto: {
            type: String,
            default: ""
        },

        resume: {
            type: String,
            default: ""
        },

        technicalSkills: {
            type: [String],
            default: []
        },

        projects: {
            type: [String],
            default: []
        },

        certifications: {
            type: [String],
            default: []
        },

        linkedInUrl: {
            type: String,
            default: ""
        },

        githubUrl: {
            type: String,
            default: ""
        },

        address: {
            type: String,
            default: ""
        },

        // Account Approval
        accountStatus: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Student", studentSchema);
