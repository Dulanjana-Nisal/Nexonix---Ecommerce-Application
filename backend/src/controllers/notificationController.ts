import { Request, Response } from "express";
import Notification from "../models/notificationModel.js";
import asyncHaddler from "../utils/asyncHaddler.js";
import NotFoundErrorHaddler from "../errors/NotFoundErrorHaddler.js";
import statusCodes from "http-status-codes";
import BadrequestErrorHaddler from "../errors/BadrequestErrorHaddler.js";
import UnauthorizedErrorHaddler from "../errors/UnauthorizedErrorHaddler.js";

type NoParams = Record<string, never>

//get Notifications
type QueryData = {
    type: string;
    status: string;
    receiver: string;
    page?: string | number;
    limit?: string: number;
}

type ObjType = {
    userId: string;
    receiver?: 'admin' | 'user';
    type?: string;
    isread?: boolean;
}
const getNotifications = asyncHaddler(async (req: Request<NoParams, unknown, unknown, QueryData>, res: Response) => {
    const { type, status, receiver } = req.query

    let queryObject: ObjType = { userId: req.user._id };

    // get admin notification
    if (req.user.role === 'admin') {
        queryObject = {
            receiver: 'admin',
            userId: req.user._id,
        }
        if (req.query.receiver === 'user') {
            queryObject.receiver = 'user'
        }
    }

    // get user notifications
    if (req.user.role === 'user') {

        queryObject = {
            receiver: 'user',
            userId: req.user._id
        }
        if (receiver === 'admin') {
            throw new UnauthorizedErrorHaddler('Not authorized!')
        }
    }

    //filter by type
    if (type) {
        queryObject.type = type
    }

    //filter by status
    if (status) {
        queryObject.isread = status == 'false' ? false : true
    }

    // notification paging
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit

    const getAllNotificationCount = await Notification.find(queryObject)
    const getAllNotification = await Notification.find(queryObject).skip(skip).limit(limit).sort({ createdAt: -1 })

    res.status(statusCodes.OK).json({
        success: true,
        all_result: getAllNotificationCount.length,
        notification_count: getAllNotification.length,
        data: getAllNotification,
        page: page
    })
})

//get All Notifications
const getAllNotifications = asyncHaddler(async (req, res) => {
    const { type, status, receiver } = req.query

    let queryObject = { userId: req.user._id };

    // get admin notification
    if (req.user.role === 'admin') {
        queryObject = {
            receiver: 'admin'
        }
        if (req.query.receiver === 'user') {
            queryObject.receiver = 'user'
        }
    }

    // get user notifications
    if (req.user.role === 'user') {
        queryObject = {
            receiver: 'user',
            userId: req.user._id
        }
        if (receiver === 'admin') {
            throw new UnauthorizedErrorHaddler('Not authorized!')
        }
    }

    //filter by type
    if (type) {
        queryObject.type = type
    }

    //filter by status
    if (status) {
        queryObject.isread = status == 'false' ? false : true
    }

    // get all notification data from db
    const getAllNotification = await Notification.find(queryObject).sort({ createdAt: -1 })

    res.status(statusCodes.OK).json({
        success: true,
        notification_count: getAllNotification.length,
        data: getAllNotification,
    })
})

//create nofidcations
const addNotifications = asyncHaddler(async (req, res) => {
    const addNotifications = await Notification.create(req.body)
    if (!addNotifications) {
        throw new BadrequestErrorHaddler('Create notification faild!')
    }
    res.status(statusCodes.CREATED).json({ success: true, data: addNotifications })
})

//get single notification
const getSingleNotification = asyncHaddler(async (req, res) => {
    const paramId = req.params.id;
    const singleNotification = await Notification.find({ _id: paramId })

    if (!singleNotification || singleNotification.length == 0) {
        throw new NotFoundErrorHaddler('Notification not found!')
    }
    res.status(statusCodes.OK).json({ success: true, data: singleNotification })
})

//update notification
const updateNotification = asyncHaddler(async (req, res) => {
    const paramID = req.params.id

    const updateNotification = await Notification.findOneAndUpdate({ _id: paramID }, req.body, { runValidators: true, returnDocument: 'after' })

    if (!updateNotification) {
        throw new NotFoundErrorHaddler('Notification not found!');
    }
    res.status(statusCodes.OK).json({ success: true, data: updateNotification })
})

//delete notification
const deleteNotification = asyncHaddler(async (req, res) => {
    const paremID = req.params.id;
    const deleteNotification = await Notification.findOneAndDelete({ _id: paremID })
    if (!deleteNotification || deleteNotification.length == 0) {
        throw new NotFoundErrorHaddler('Notification not found!');
    }
    res.status(200).json({ success: true, message: `${deleteNotification._id} is deleted!` })
})

export {
    getNotifications,
    getAllNotifications,
    addNotifications,
    getSingleNotification,
    updateNotification,
    deleteNotification
}