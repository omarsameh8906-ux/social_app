import mongoose from "mongoose";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "../enum";



export interface IUser {
        extra?:{name:string};
        status:AccountStatusEnum;
        changeStatusAt?:Date;
        firstName:string;
        lastName:string;
        username?:string;
        email:string;
        password:string;
        phone?:string;
        DOB?:Date;
        confirmEmail?:Date;
        image?:string;
        coverImage?:string[];
        gender:GenderEnum;
        role:RoleEnum;
        provider:ProviderEnum;
        changeCredentialsTime?: Date;
        createdAt?:Date;
        updatedAt?:Date;
        friends: mongoose.Types.ObjectId[] | IUser[]
}