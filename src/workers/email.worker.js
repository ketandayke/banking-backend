import  {Worker} from "bullmq";
import redisConnection from "../config/redis.config.js";
import { sendRegistrationEmail,sendTransactionSuccessEmail,sendTransactionFailureEmail } from "../services/email.service.js";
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
                await sendRegistrationEmail(email,fullName);
                break;
            }

            case "transactionSuccess":{
                const {email,name,amount,toAccount}=job.data;
                await sendTransactionSuccessEmail(email,name,amount,toAccount);
                break;
            }

            case "transactionFailure":{
                const {email,name,amount,toAccount}=job.data;
                await sendTransactionFailureEmail(email,name,amount,toAccount);
                break;
             }
        }

    },
    { connection: redisConnection }
);

worker.on("completed", (job) => console.log(`Job ${job.id} completed!`));
worker.on("failed", (job, err) => console.error(`Job ${job.id} failed: ${err.message}`));