import ApiError from "../utils/ApiError.js";
const validate=(schema)=>(req,res,next)=>{
   try {
       schema.parse(req.body);
       next();
   } catch (error) {
      const validationError= new ApiError(400,error.message||"Validation Error",error);
      next(validationError);
   }
}

export {validate}