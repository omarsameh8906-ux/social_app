import mongoose from "mongoose";
import { IFriendRequest } from "../../common/interface/friend.request.interface";
import { FriendRequestEnum } from "../../common/enum";

const friendRequestSchema = new mongoose.Schema<IFriendRequest>({
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: Number,
        enum: FriendRequestEnum,
        default: FriendRequestEnum.PENDING
    },
    note: {
        type: String,
        minLength:5 ,
        maxLength:5000
    }
}, {
    timestamps: true
});

export const friendRequestModel =
    mongoose.models.FriendRequest ||
    mongoose.model<IFriendRequest>("FriendRequest", friendRequestSchema);