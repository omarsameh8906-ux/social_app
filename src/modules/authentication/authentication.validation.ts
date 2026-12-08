import {z} from "zod";
import { languageEnum } from "../../common/enum";
import { generalValidationFields } from "../../common/utlis";



export const loginSchema = (language:languageEnum)=>{
    return z.strictObject({
    email:generalValidationFields.email(language),
    password:generalValidationFields.password(language),
    FCM: z.string().trim().min(1).optional()


})
}

export const login = (language:languageEnum)=>{
    return z.object({
    body:loginSchema(language)
    })
}

export const confirmEmail = (language:languageEnum)=>{
    return z.object({
        body:z.strictObject({
            email:generalValidationFields.email(language),
            otp:generalValidationFields.otp(language)

        })
    })
}

export const ResendConfirmEmail = (language:languageEnum)=>{
    return z.object({
        body:z.strictObject({
            email:generalValidationFields.email(language),

        })
    })
}

export const ResetForgetPassword = (language:languageEnum)=>{
    return z.object({
        body:z.strictObject({
            email:generalValidationFields.email(language),
            otp:generalValidationFields.otp(language),
            password:generalValidationFields.password(language),
            confirmPassword:generalValidationFields.password(language),
        }).superRefine((data,ctx)=>{
            generalValidationFields.matchFields({original:"password", copy: "confirmPassword" , data , ctx})
        })
    })
}

export const signup = (language:languageEnum)=>{
    return z.object({
    body:loginSchema(language).safeExtend({
    username:generalValidationFields.username(language),
    confirmPassword:generalValidationFields.password(language),
    phone:generalValidationFields.phone(language),
    DOB: z.coerce.date().optional(),
}).superRefine((data,ctx)=>{
    generalValidationFields.matchFields({original:"password" , copy:"confirmPassword" , data , ctx , language})

    })
})
}