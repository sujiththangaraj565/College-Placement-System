const express = require("express");
const router = express.Router();

const studentAuth = require("../middleware/studentAuth");

const {
    getMyNotifications,
    markAsRead
} = require("../controllers/notificationController");

router.get("/my-notifications", studentAuth, getMyNotifications);

router.put("/:id/read", studentAuth, markAsRead);

module.exports = router;