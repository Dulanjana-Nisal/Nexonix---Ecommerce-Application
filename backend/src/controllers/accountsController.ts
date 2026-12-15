import { Request, Response } from "express";
import Users from "../models/usersModule.js";
import asyncHaddler from "../utils/asyncHaddler.js";
import BadrequestErrorHaddler from "../errors/BadrequestErrorHaddler.js";
import NotFoundErrorHaddler from "../errors/NotFoundErrorHaddler.js";
import statusCodes from "http-status-codes";
import "dotenv/config";

type RequestBody = {
    email: string;
    role?: 'admin' | 'user'
    password?: string;
}

//user signup constroller
const userSignup = asyncHaddler(async (req: Request<RequestBody>, res: Response) => {
    if (req.body.email === process.env.ADMIN_EMAIL) {
        req.body.role = 'admin'
    }
    const signup = await Users.create(req.body);
    if (!signup) {
        throw new BadrequestErrorHaddler('User signup error!')
    }
    const token = await signup.createJWT(signup)
    if (!token) {
        throw new BadrequestErrorHaddler('Token is not created')
    }
    res.status(statusCodes.CREATED).json({ success: true, data: signup, token: token })
})

//user signin controller
const userSignin = asyncHaddler(async (req: Request<RequestBody>, res: Response) => {
    const { email, password } = req.body

    //check user is registerd
    const signin = await Users.findOne({ email: email })
    if (!signin) {
        throw new NotFoundErrorHaddler('User not Found!')
    }

    //make sure email and password not empty spaces
    if (!email || !password) {
        throw new BadrequestErrorHaddler('Email and Password required!')
    }
    //check password is correct
    const checkPass: boolean = await signin.decodePassword(password)
    if (!checkPass) {
        throw new BadrequestErrorHaddler('Invalid Password!')
    }

    const token = await signin.createJWT(signin)
    res.status(statusCodes.OK).json({
        success: true,
        user:
        {
            _id: signin._id,
            name: signin.name,
            email: signin.email,
            role: signin.role,
            joined: signin.createdAt || "no date"
        },
        token: token
    })
})

//delete users
const deleteUsers = asyncHaddler(async (req: Request<{ id: string }>, res: Response) => {
    const userId = req.params?.id;

    if (!userId) throw new Error("Wrong User id!");

    const deleteUser = await Users.findOneAndDelete({ _id: userId })

    if (!deleteUser) {
        res.status(statusCodes.BAD_REQUEST).json({ success: false, message: `Not user found with ${userId} user ID` })
    }
    res.status(statusCodes.OK).json({ success: true, message: `${userId} user is deleted` })
})

export {
    userSignup,
    userSignin,
    deleteUsers
}
