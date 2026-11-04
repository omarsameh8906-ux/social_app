import { GenderEnum, ProviderEnum, RoleEnum } from "../enum";



export interface IUser {
        firstName:string;
        lastName:string;
        username?:string;
        email:string;
        password:string;
        phone?:string;
        DOB?:string;
        confirmEmail?:string;
        image?:string;
        coverImage?:string[];
        gender:GenderEnum;
        role:RoleEnum;
        provider:ProviderEnum;
        changeCredentialsTime?: string;
        createdAt?:string;
        updatedAt?:string;
}