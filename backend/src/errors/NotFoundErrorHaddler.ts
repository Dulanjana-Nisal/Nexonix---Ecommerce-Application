import CustomErrorHaddler from "./CustomErrorHaddler.js";
import statusCodes from "http-status-codes";

class NotFoundErrorHaddler extends CustomErrorHaddler{
    constructor(message: string){
        super(message, statusCodes.NOT_FOUND, "NOT_FOUND");
    }
}

export default NotFoundErrorHaddler;