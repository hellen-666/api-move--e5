export class AppErrors extends Error{
    public readonly statusCode: number;
    public readonly  isOperational: boolean;
    
    constructor(message: string, statusCode = 400){
        super(message);

        this.statusCode = statusCode;
        this.isOperational = true;

        this.name = "AppErros";

        Error.captureStackTrace(this, this.constructor);
    }
}