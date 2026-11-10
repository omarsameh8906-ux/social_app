

// export interface ISignupDto {
//     username:string;
//     email:string;
//     password:string;
//     phone:string;
//     confirmPassword:string;

import z from "zod";
import { confirmEmail, login, ResendConfirmEmail, signup } from "../authentication.validation";


export type SignupDto = z.infer<ReturnType<typeof signup>>
export type ConfirmEmailDto = z.infer<ReturnType<typeof confirmEmail>>['body']
export type ResendConfirmEmailDto = z.infer<ReturnType<typeof ResendConfirmEmail>>['body']
export type loginDto = z.infer<ReturnType<typeof login>>['body']

