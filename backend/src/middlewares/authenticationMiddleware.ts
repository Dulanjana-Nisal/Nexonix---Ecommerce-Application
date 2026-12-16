import { NextFunction, Request, Response, RequestHandler } from "express";
import BadrequestErrorHaddler from "../errors/BadrequestErrorHaddler.js";
import UnauthorizedErrorHaddler from "../errors/UnauthorizedErrorHaddler.js";
import jwt from "jsonwebtoken";

const authenticationMiddleware: RequestHandler<any, any, any, any> = (req: Request, res: Response, next: NextFunction) => {
    const author = req.headers.authorization
    const token: string | undefined = author.split(' ')[1]

    //check if toke is broke
    if (!token || !author.startsWith('Bearer ')) {
        throw new BadrequestErrorHaddler('Token Error')
    }

    // verify token
    const user = jwt.verify(token, process.env.JWT_SECRET)

    if (!user) {
        throw new UnauthorizedErrorHaddler('User Athorized Faild!')
    }
    req.user = user;
    next();
}

export default authenticationMiddleware;