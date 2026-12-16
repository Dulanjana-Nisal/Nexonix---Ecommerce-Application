import { NextFunction, Request, Response } from "express";
import statusCodes from "http-status-codes";

const notFoundMiddleware = (req: Request, res: Response, next: NextFunction): Response<string> =>{
    return res.status(statusCodes.NOT_FOUND).send('Route not found')
}

export default notFoundMiddleware;