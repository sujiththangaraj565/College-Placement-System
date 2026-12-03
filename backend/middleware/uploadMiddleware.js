
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create uploads directory if it doesn't exist
const uploadDirectory = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1E9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

// Validate uploaded files
const fileFilter = (req, file, cb) => {
    if (file.fieldname === "resume") {
        if (
            file.mimetype === "application/pdf" &&
            path.extname(file.originalname).toLowerCase() === ".pdf"
        ) {
            return cb(null, true);
        }

        return cb(new Error("Only PDF files are allowed for resumes"));
    }

    if (file.fieldname === "profilePhoto") {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (
            allowedTypes.includes(file.mimetype) &&
            [".jpg", ".jpeg", ".png", ".webp"].includes(
                path.extname(file.originalname).toLowerCase()
            )
        ) {
            return cb(null, true);
        }

        return cb(new Error("Only JPG, PNG and WEBP images are allowed"));
    }

    cb(new Error("Invalid file field"));
};

// Configure Multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
