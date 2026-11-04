
import { EventEmitter } from "node:events"
import { verifyEmailTemplate } from "./email.template";
import { sendEmail } from "./send.email";
import { EmailSubjectEnum } from "../../enum";
export const emailEvent = new EventEmitter();

emailEvent.on("sendEmail" , async ({
  
    recipients,
     subject= EmailSubjectEnum.CONFIRM_EMAIL,
      data
  })=>{
try {
        await sendEmail({
        ...recipients,
        subject,
        html:verifyEmailTemplate({code:data.code, subject , title: data.title ?? subject})
    })

} catch (error) {
    
  console.error("emailEvent error:", error)

}

})
