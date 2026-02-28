import nodemailer from "nodemailer"
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../../.env")
});
const transporter=nodemailer.createTransport({
    service:"gmail",
    auth:{
        type:"OAuth2",
        user:process.env.EMAIL_USER,
        clientId:process.env.CLIENT_ID,
        clientSecret:process.env.CLIENT_SECRET,
        refreshToken:process.env.CLIENT_REFRESH_TOKEN
    }
});
console.log(`this is refresh token ${process.env.CLIENT_REFRESH_TOKEN} app password ${process.env.APP_PASSWORD}`);
// const transporter = nodemailer.createTransport({
//     host: "smtp.gmail.com",
//     port: 465,
//     secure: true,
//     auth: {
//       user: process.env.EMAIL_USER,
//       pass: process.env.APP_PASSWORD
//     }
//   });
// console.log(`this is refresh token ${process.env.CLIENT_REFRESH_TOKEN}`);
transporter.verify((error,success)=>{
    if(error){
        console.error(`Error in Email server setup ${error}`)
    }else{
        console.log(`Email server is ready to send email`)
    }
});

const sendEmail=async (to,subject,text,html)=>{
   try {
      const info=await transporter.sendMail({
        from:`Banking-Backend : <${process.env.EMAIL_USER}>`,
        to,//list of users
        subject,//subject of email
        text,//plain text body
        html // html body
      })
      console.log(`Email delivered successfully to ${to} and information ${info.messageId}`)
      console.log(`preview url ${nodemailer.getTestMessageUrl(info)}`);
    
   } catch (error) {
       console.error(`Error in sending email ${error}`)
   }
}

const sendRegistrationEmail=(email,userName)=>{
    const subject = `Welcome ${userName} to Banking Backend`;

    const text =
    `Welcome ${userName}! Your account has been successfully created on our banking platform.
    If this wasn’t you, please contact our support team immediately.`;

    const html =
    `<p><strong>Welcome ${userName}!</strong> Your account has been successfully created on our banking platform.</p>
    <p>If this wasn’t you, please contact our support team immediately.</p>`;

    sendEmail(email,subject,text,html);
} 
const sendTransactionSuccessEmail = (email, name, amount, toAccount) => {
    const subject = `₹${amount} transferred successfully`;
  
    const text = 
  `Hi ${name},
  
  Your transaction of ₹${amount} to account ${toAccount} was completed successfully.
  
  If you did not initiate this transaction, contact support immediately.`;
  
    const html = 
  `<p>Hi <strong>${name}</strong>,</p>
  <p>Your transaction of <strong>₹${amount}</strong> to account <strong>${toAccount}</strong> was completed successfully.</p>
  <p>If you did not initiate this transaction, contact support immediately.</p>`;
  
    return sendEmail(email, subject, text, html);
  };

  const sendTransactionFailureEmail = (email, name, amount, toAccount) => {
    const subject = `Transaction of ₹${amount} failed`;
  
    const text =
    `Hi ${name},
    
    Your transaction of ₹${amount} to account ${toAccount} could not be completed.
    
    Please try again or contact support if the issue persists.`;
  
    const html =
    `<p>Hi <strong>${name}</strong>,</p>
    <p>Your transaction of <strong>₹${amount}</strong> to account <strong>${toAccount}</strong> could not be completed.</p>
    <p>Please try again or contact support if the issue persists.</p>`;
    
    return sendEmail(email, subject, text, html);
  };

export {
    sendRegistrationEmail,
    sendTransactionSuccessEmail,
    sendTransactionFailureEmail
}