class CustomErrorHaddler extends Error{

    readonly status: string | number;
    readonly code: string | number;

    constructor(message: string, status: string | number, code: string | number){
        super(message)
        this.status = status;
        this.code = code;
    }
}

export default CustomErrorHaddler;