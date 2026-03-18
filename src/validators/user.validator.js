import {z} from "zod";

const registerSchema=z.object({
    fullName:z.string().min(2,"Name must be of a atleast 2 characters"),
    email:z.string().email("Email is invalid"),
    password:z.string().min(6,"Password must be atleast of 6 length")

})

const loginSchema=z.object({
    email:z.string().email("Invalid email format"),
    password:z.string().min(6,"Password must of atleast 6 length")
})

export  {registerSchema , loginSchema}