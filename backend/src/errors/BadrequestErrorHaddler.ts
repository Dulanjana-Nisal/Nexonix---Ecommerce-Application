import CustomErrorHaddler from "./CustomErrorHaddler.js";
import statusCodes from "http-status-codes";

class BadrequestErrorHaddler extends CustomErrorHaddler{
    constructor(message: string){
        super(message, statusCodes.BAD_REQUEST, "BAD_REQUEST");
    }
}

export default BadrequestErrorHaddler;