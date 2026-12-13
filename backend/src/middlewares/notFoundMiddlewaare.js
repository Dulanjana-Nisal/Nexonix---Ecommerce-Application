import statusCodes from "http-status-codes";

const notFoundMiddleware = (req,res,next)=>{
    res.status(statusCodes.NOT_FOUND).send('Route not found')
}

export default notFoundMiddleware;