import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { PrivacyPostEnum, ReactionEnum } from "../enum/post.enum";


export interface IReaction {

        createdAt?:Date;
        updatedAt?:Date;
        createdBy: mongoose.Types.ObjectId | IUser;
        reaction: ReactionEnum
}
export interface IPost {
        folderId:number;
        content:string;
        attachments: string[];
        mentions?: mongoose.Types.ObjectId[] | IUser[];
        reaction?: IReaction[];
        privacy: PrivacyPostEnum
        createdBy: mongoose.Types.ObjectId | IUser ;
        createdAt?:Date;
        updatedAt?:Date;
        sharedBy: mongoose.Types.ObjectId[] | IUser[] ;
        allowShare: boolean;
}