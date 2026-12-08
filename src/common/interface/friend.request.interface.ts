

import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { FriendRequestEnum } from "../enum";

export interface IFriendRequest {
    senderId: mongoose.Types.ObjectId | IUser;
    receiverId: mongoose.Types.ObjectId | IUser;
    status: FriendRequestEnum;
    note?: string;
    createdAt?:Date;
    updatedAt?:Date;
}