import { NextFunction, Request, Response } from "express";
import UnauthorizedErrorHaddler from "../errors/UnauthorizedErrorHaddler.js";

function verifyAdminMiddleware(req: Request, res: Response, next: NextFunction){
    
    //check if authorization is done!
    if(!req.user.role){
        throw new UnauthorizedErrorHaddler('User Athorized Faild!')
    }

    //check role
    if(req.user.role !== 'admin'){
        throw new UnauthorizedErrorHaddler('Admin Athorized Faild!')
    }

    next()
}

export default verifyAdminMiddleware;