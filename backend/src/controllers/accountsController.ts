import { Request, Response } from "express";
import Users from "../models/usersModule.js";
import asyncHaddler from "../utils/asyncHaddler.js";
import BadrequestErrorHaddler from "../errors/BadrequestErrorHaddler.js";
import NotFoundErrorHaddler from "../errors/NotFoundErrorHaddler.js";
import statusCodes from "http-status-codes";
import "dotenv/config";

//user signup constroller
type SignupBody = {
    email: string | undefined;
    role: 'admin' | 'user' | undefined;
}
const userSignup = asyncHaddler(async (req: Request<Record<string, never>, unknown, SignupBody>, res: Response) => {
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
    return res.status(statusCodes.CREATED).json({ success: true, data: signup, token: token })
})

//user signin controller
type SigninBody = {
    email: string | undefined;
    password: string | undefined;
}
const userSignin = asyncHaddler(async (req: Request<Record<string, never>, unknown, SigninBody>, res: Response) => {
    const { email, password } = req.body
    
    //make sure email and password not empty spaces
    if (!email || !password) {
        throw new BadrequestErrorHaddler('Email and Password required!')
    }

    //check user is registerd
    const signin = await Users.findOne({ email: email })
    if (!signin) {
        throw new NotFoundErrorHaddler('User not Found!')
    }

    //check password is correct
    const checkPass: boolean = await signin.decodePassword(password)
    if (!checkPass) {
        throw new BadrequestErrorHaddler('Invalid Password!')
    }

    const token = await signin.createJWT(signin)
    return res.status(statusCodes.OK).json({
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
    const userId = req.params.id;

    if (!userId) throw new Error("Wrong User id!");

    const deleteUser = await Users.findOneAndDelete({ _id: userId })

    if (!deleteUser) {
        return res.status(statusCodes.BAD_REQUEST).json({ success: false, message: `Not user found with ${userId} user ID` })
    }
    return res.status(statusCodes.OK).json({ success: true, message: `${userId} user is deleted` })
})

export {
    userSignup,
    userSignin,
    deleteUsers
}
