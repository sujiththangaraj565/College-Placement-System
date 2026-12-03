const Notification = require("../models/Notification");

// Student views own notifications
const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            student: req.studentId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            totalNotifications: notifications.length,
            notifications
        });

    } catch (error) {
        res.status(500).json({
            message: "Error fetching notifications"
        });
    }
};

// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                student: req.studentId
            },
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.status(200).json({
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating notification"
        });
    }
};

module.exports = {
    getMyNotifications,
    markAsRead
};