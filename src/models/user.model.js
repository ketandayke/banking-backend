import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const UserSchema= new mongoose.Schema({
    email:{
        type:String,
        required:[true,"email is required field"],
        trim:true,
        unique:true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please enter a valid email address"
          ]    
        },
    password:{
        type:String,
        required:[true,"password is required field"],
        minLength:[6,"min length of password should be 6"],
        select:false
    },
    fullName:{
        type:String,
        required:[true,"name is required field"]
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    },
    refreshToken:{
        type:String
    }
},{timestamps:true})


UserSchema.pre("save",async function(){
     if(!this.isModified("password")){
        return 
     }
    const salt=await bcrypt.genSalt(10);
    this.password=await bcrypt.hash(this.password,salt);
    
     
})

UserSchema.methods.comparePassword=async function(password){
    return await bcrypt.compare(password,this.password);
}

UserSchema.methods.generateAccessToken=function(){
      return jwt.sign(
            {_id:this._id,
             email:this.email
            },
            process.env.ACCESS_JWT_SECRET,
            {expiresIn:process.env.ACCESS_TOKEN_EXPIRY}
         ) 
}
UserSchema.methods.generateRefreshToken=function(){
        return jwt.sign(
            {_id:this._id,
             email:this.email
            },
            process.env.REFRESH_JWT_SECRET,
            {expiresIn:process.env.REFRESH_TOKEN_EXPIRY}
        )
        
}


const User= mongoose.model("User",UserSchema);
export default User;