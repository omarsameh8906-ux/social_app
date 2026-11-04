
import nodemailer  from "nodemailer";
import { APP_EMAIL, APP_PASSWORD, APPLICATION_NAME } from "../../../config.js";
import { EmailSubjectEnum } from "../../enum";
import { BadRequestException } from "../../exception";

export const UserEmailKey = ({email , subject}:{email:string , subject:EmailSubjectEnum})=>{
  return `User::${email}::${subject}::OTP`
}

export const UserEmailTrialsKey = ({email , subject}:{email:string , subject:EmailSubjectEnum})=>{
  return `${UserEmailKey({email , subject})}::Trials`
}

const transporter = nodemailer.createTransport({
  service:"gmail",
  auth: {
    user: APP_EMAIL,
    pass: APP_PASSWORD,
  },
});

export const sendEmail = async ({
    to,
    cc,
    bcc,
    subject,
    text,
    html,
    attachments=[]
}:{
    to?: string | string[] ;
    cc?: string | string[] ;
    bcc?: string | string[] ;
    subject:string;
    text?:string;
    html?:string;
    attachments?:any[]
})=>{
try {
    if(!to?.length && !cc?.length && !bcc?.length){
        throw new BadRequestException("Missing Email Recipients")
    }
      if(!text?.length && !html?.length && !attachments?.length){
        throw new BadRequestException("Missing Email Content")
    }
  const info = await transporter.sendMail({
    from: `"${APPLICATION_NAME}" <${APP_EMAIL}>`, 
    to,
    cc,
    bcc,
    subject,
    text,
    html,
    attachments
  });

 
} catch (err) {
 
  console.error("Error while sending mail:", err)
  

}
}