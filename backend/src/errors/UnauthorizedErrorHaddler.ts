import CustomErrorHaddler from "./CustomErrorHaddler.js";
import statusCodes from "http-status-codes";

class UnauthorizedErrorHaddler extends CustomErrorHaddler{

    constructor(message: string){
        super(message, statusCodes.UNAUTHORIZED, "UNAUTHORIZED");
    }
}

export default UnauthorizedErrorHaddler;