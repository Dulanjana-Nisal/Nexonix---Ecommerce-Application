import express from "express";
import authenticationMiddleware from "../middlewares/authenticationMiddleware.js";
import { getNotifications, getAllNotifications, addNotifications, getSingleNotification, updateNotification, deleteNotification } from "../controllers/notificationController.js";
const router = express.Router()

router.route('/').get(authenticationMiddleware, getNotifications).post(addNotifications);
router.route('/all').get(authenticationMiddleware, getAllNotifications);
router.route('/:id').get(getSingleNotification).patch(updateNotification).delete(deleteNotification);

export default router