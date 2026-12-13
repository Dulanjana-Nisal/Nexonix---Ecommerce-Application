import CustomErrorHaddler from "./CustomErrorHaddler.js";
import statusCodes from "http-status-codes";

class BadrequestErrorHaddler extends CustomErrorHaddler{
    constructor(message){
        super(message)
        this.status = statusCodes.BAD_REQUEST
        this.code = "BAD_REQUEST"
    }
}

export default BadrequestErrorHaddler;