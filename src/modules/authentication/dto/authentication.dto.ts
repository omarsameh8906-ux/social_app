

// export interface ISignupDto {
//     username:string;
//     email:string;
//     password:string;
//     phone:string;
//     confirmPassword:string;

import z from "zod";
import { signup } from "../authentication.validation";




export type SignupDto = z.infer<ReturnType<typeof signup>>