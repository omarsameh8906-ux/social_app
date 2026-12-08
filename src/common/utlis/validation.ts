import { z } from "zod"
import mongoose from "mongoose"
import { languageEnum } from "../enum"


const translateObj = {
    username: {
        AR: "عفوا لا يمكن ادخال اسم المستخدم اقل من حرفين",
        EN: "minimum username length is 2 char"
    }
}



const matchFields = ({ original, copy, data, ctx, language }: { original: string, copy: string, data: any, ctx: z.RefinementCtx, language?: languageEnum }) => {
    if (data[original] != data[copy]) {
        ctx.addIssue({
            code: "custom",
            message: language == languageEnum.AR ? `فشل التطابق بين ${original} , ${copy}` : `Fail to match between ${original} and ${copy}`,
            path: ["copy"]
        })

    }
}

export const generalValidationFields = {
    email: (language: languageEnum) => z.email({ message: "Invalid Email Format ,please add valid email like example@any.com" }),
    password: (language: languageEnum) => z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*_]).{8,16}$/).min(8).max(16),
    username: (language: languageEnum) => z.string().min(2, { message: language == languageEnum.AR ? translateObj.username.AR : translateObj.username.EN }).max(50),
    phone: (language: languageEnum) => z.e164(),
    otp: (language: languageEnum) => z.string().regex(/^\d{6}$/, { message: language == languageEnum.AR ? "رمز التحقق يجب أن يكون 6 أرقام" : "OTP must be 6 digits" }),
    id: (language: languageEnum) => z.string().refine((data) => { return mongoose.Types.ObjectId.isValid(data) }, { message: "Invalid Format" }),
    file: (language: languageEnum) => z.object({
        fieldname: z.string(),
        originalname: z.string(),
        encoding: z.string(),
        mimetype: z.string(),
        buffer: z.instanceof(Buffer),
        size: z.number(),
        path: z.string().optional()
    }),
    matchFields
}