import { Request, Response } from "express";
import Notification from "../models/notificationModel.js";
import asyncHaddler from "../utils/asyncHaddler.js";
import NotFoundErrorHaddler from "../errors/NotFoundErrorHaddler.js";
import statusCodes from "http-status-codes";
import BadrequestErrorHaddler from "../errors/BadrequestErrorHaddler.js";
import UnauthorizedErrorHaddler from "../errors/UnauthorizedErrorHaddler.js";

type NoParams = Record<string, never>
type ObjType = {
    userId: string;
    receiver?: 'admin' | 'user';
    type?: string;
    isread?: boolean;
}

//get Notifications
type QueryData = {
    type: string;
    status: string;
    receiver: string;
    page?: string | number;
    limit?: string | number;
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
type NotificationQuery = {
    type: string;
    status: boolean | string;
    receiver: 'admin' | 'user';
    isread: boolean | string;
}

const getAllNotifications = asyncHaddler(async (req: Request<NoParams, unknown, unknown, NotificationQuery>, res: Response) => {
    const { type, status, receiver } = req.query

    let queryObject: ObjType = { userId: req.user._id };

    // get admin notification
    if (req.user.role === 'admin') {
        queryObject = {
            userId: req.user?._id,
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
            userId: req.user?._id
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
type NotificationBody = {
    userId: string;
    type: 'orders' | 'products' | 'users' | 'deletes';
    receiver: 'admin' | 'user';
    title: string;
    message: string;
    isRead?: boolean;
}

const addNotifications = asyncHaddler(async (req: Request<NoParams, unknown, NotificationBody>, res: Response) => {
    const addNotifications = await Notification.create(req.body)
    if (!addNotifications) {
        throw new BadrequestErrorHaddler('Create notification faild!')
    }
    res.status(statusCodes.CREATED).json({ success: true, data: addNotifications })
})

//get single notification
const getSingleNotification = asyncHaddler(async (req: Request<{id: string}>, res: Response) => {
    const paramId = req.params.id;
    const singleNotification = await Notification.find({ _id: paramId })

    if (!singleNotification || singleNotification.length == 0) {
        throw new NotFoundErrorHaddler('Notification not found!')
    }
    res.status(statusCodes.OK).json({ success: true, data: singleNotification })
})

//update notification
const updateNotification = asyncHaddler(async (req: Request<{id: string}>, res: Response) => {
    const paramID = req.params.id

    const updateNotification = await Notification.findOneAndUpdate({ _id: paramID }, req.body, { runValidators: true, returnDocument: 'after' })

    if (!updateNotification) {
        throw new NotFoundErrorHaddler('Notification not found!');
    }
    res.status(statusCodes.OK).json({ success: true, data: updateNotification })
})

//delete notification
const deleteNotification = asyncHaddler(async (req: Request<{id: string}> , res: Response) => {
    const paremID = req.params.id;
    const deleteNotifications = await Notification.findOneAndDelete({ _id: paremID })
    if (!deleteNotifications || [deleteNotifications].length == 0) {
        throw new NotFoundErrorHaddler('Notification not found!');
    }
    res.status(200).json({ success: true, message: `${deleteNotifications._id} is deleted!` })
})

export {
    getNotifications,
    getAllNotifications,
    addNotifications,
    getSingleNotification,
    updateNotification,
    deleteNotification
}