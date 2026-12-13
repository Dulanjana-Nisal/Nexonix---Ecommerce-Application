import CustomErrorHaddler from "./CustomErrorHaddler.js";
import statusCodes from "http-status-codes";

class NotFoundErrorHaddler extends CustomErrorHaddler{
    constructor(message){
        super(message)
        this.status = statusCodes.NOT_FOUND
        this.code = "NOT_FOUND"
    }
}

export default NotFoundErrorHaddler;