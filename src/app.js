import express from 'express'
import errorHandler from './middlewares/errorHandler.js';
import cookieParser from "cookie-parser"
import cors from "cors";
import helmet from "helmet";
/**
 *  import all routers
 */
import authRouter from "./routes/auth.routes.js"
import accountRouter from "./routes/account.routes.js"
import transactionRouter from "./routes/transaction.routes.js"
const app=express();
const allowedOrigins = [
    "http://localhost:5173",
    "https://your-frontend-domain.com",
    "*"
  ];
  
app.use(
    cors({
      origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
      credentials: true
    })
  );
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.use(cookieParser());
app.use(helmet())

/**
 * configuring all routes
 */
app.get("/",(req,res)=>{
    res.send("Server is live ! hit apis for result");
})
app.use("/api/v1/auth",authRouter);
app.use("/api/v1/accounts",accountRouter);
app.use("/api/v1/transactions",transactionRouter);

app.get("/",(req,res)=>{
    res.send("this is ketan");
})
app.use(errorHandler);
export {app};