import  {Worker} from "bullmq";
import redisConnection from "../config/redis.config.js";
import { sendRegistrationEmail,sendTransactionSuccessEmail,sendTransactionFailureEmail } from "../services/email.service.js";
import logger from "../utils/logger.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../../.env")
});
const worker = new Worker(
    "emailQueue", // Must match the name used in your Queue definition
    async (job) => {
        switch(job.name){
            case "registrationEmail":{
                const {email,fullName}=job.data;
                logger.info({ email }, "Sending User registraction email");
                await sendRegistrationEmail(email,fullName);
                logger.info({ email }, "Email sent successfully");
                break;
            }

            case "transactionSuccess":{
                const {email,name,amount,toAccount}=job.data;
                logger.info({ email }, "Sending Transaction success email");
                await sendTransactionSuccessEmail(email,name,amount,toAccount);
                logger.info({ email }, "Email sent successfully");
                break;
            }

            case "transactionFailure":{
                const {email,name,amount,toAccount}=job.data;
                logger.info({ email }, "Sending Transaction Failure email");
                await sendTransactionFailureEmail(email,name,amount,toAccount);
                logger.info({ email }, "Email sent successfully");
                break;
             }
        }

    },
    { connection: redisConnection }
);

worker.on("completed", (job) => logger.info({jobId:job.id},"Job completed"));
worker.on("failed", (job, err) => logger.error({jobId:job.id,err:err},"Job Failed"));