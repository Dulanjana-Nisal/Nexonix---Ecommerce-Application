import { Request, Response } from "express";
import BadrequestErrorHaddler from "../errors/BadrequestErrorHaddler.js";
import NotFoundErrorHaddler from "../errors/NotFoundErrorHaddler.js";
import UnauthorizedErrorHaddler from "../errors/UnauthorizedErrorHaddler.js";
import Users from "../models/usersModule.js";
import asyncHaddler from "../utils/asyncHaddler.js";

type NoParam = Record<string, never>
type MongoNameTypes = { $regex: string; $options: string; }

//get all users data
type UsersType = {
    search?: string;
    role?: 'admin' | 'user';
    userId?: string;
    page?: string | number;
    limit?: string | number;
}

type QuerySelectorType = {
    name?: MongoNameTypes;
    role?: 'admin' | 'user';
    _id?: string;
}
const getAllUsers = asyncHaddler(async (req: Request<NoParam, unknown, unknown, UsersType>, res: Response) => {
    const { search, role, userId } = req.query

    const querySelectore: QuerySelectorType = {}

    if (search) {
        querySelectore.name = { $regex: search, $options: 'i' };
    }

    if (role) {
        querySelectore.role = role
    }

    if (userId) {
        querySelectore._id = userId
    }

    //product paging
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit

    const usersCount = await Users.find(querySelectore, { password: 0 })
    const allUsers = await Users.find(querySelectore, { password: 0 }).skip(skip).limit(limit).sort({ createdAt: -1 })
    return res.status(200).json({ success: true, page: page, all_result: usersCount.length, data: allUsers })
})

// Update users
type UserBodyType = {
    name?: string;
    email?: string;
    password?: string;
    role?: 'user' | 'admin';
}
const updateUsers = asyncHaddler(async (req: Request<{ id: string }, unknown, UserBodyType>, res: Response) => {
    const userId = req.params.id
    if ("password" in req.body) {
        throw new BadrequestErrorHaddler('Cant update password!')
    }
    if ("_id" in req.body || "email" in req.body) {
        throw new BadrequestErrorHaddler('Cant update ID or Email')
    }
    if (req.user.role !== "admin") {
        throw new UnauthorizedErrorHaddler('Not authorized')
    }
    if (!req.body.name || req.body.name === "" || !req.body.role) {
        throw new BadrequestErrorHaddler('Update values are Empty')
    }
    const updateUser = await Users.findOneAndUpdate({ _id: userId }, req.body, { runValidators: true, returnDocument: 'after' })

    if (!updateUser) {
        throw new NotFoundErrorHaddler('User not found!')
    }

    return res.status(200).json({ success: true, data: updateUser })
})

// Delete users 
const deleteUsers = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const userId = req.params.id;
    if (req.user.role !== "admin") {
        throw new UnauthorizedErrorHaddler('Not authorized!')
    }
    const deleteUser = await Users.findOneAndDelete({ _id: userId });
    if (!deleteUser) {
        throw new NotFoundErrorHaddler('User not found!')
    }
    return res.status(200).json({ success: true, data: deleteUser });
})

export {
    getAllUsers,
    deleteUsers,
    updateUsers,
}