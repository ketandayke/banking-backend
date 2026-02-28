 import ApiError from "../utils/ApiError.js";
 function errorHandler(err,req,res,next){
    let error=err;
    // if error is not instance of ApiError wrap it
    if(!(error instanceof(ApiError))){
        const statusCode=error.statusCode||500 ;
        const message=error.message||"Internal server error";
        error= new ApiError(statusCode,message,[],err.stack);
    }
    const response={
        ...error,
        message:error.message,
        ...(process.env.NODE_ENV==="development")?{stack:error.stack}:{}
    }

    res.status(error.statusCode)
       .json(response);
}

export default errorHandler;