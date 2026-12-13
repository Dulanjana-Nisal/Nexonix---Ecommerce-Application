import CustomErrorHaddler from "./CustomErrorHaddler.js";
import statusCodes from "http-status-codes";

class UnauthorizedErrorHaddler extends CustomErrorHaddler{
    constructor(message){
        super(message)
        this.status = statusCodes.UNAUTHORIZED
        this.code = "UNAUTHORIZED"
    }
}

export default UnauthorizedErrorHaddler;