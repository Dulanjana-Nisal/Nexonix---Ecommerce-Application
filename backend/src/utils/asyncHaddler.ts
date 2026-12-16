import { Request, RequestHandler } from "express";

const asyncHaddler = <
    Params = Record<string, string>,
    ResBody = unknown,
    ReqBody = unknown,
    QueryBody = Request['query'],
>(fn: RequestHandler<Params, ResBody, ReqBody, QueryBody>): RequestHandler<Params, ResBody, ReqBody, QueryBody> => {
    return function (req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next)
    }
}

export default asyncHaddler;