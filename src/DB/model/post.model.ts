import mongoose, { HydratedDocument } from "mongoose";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum";
import { IPost, IReaction } from "../../common/interface";
import { PrivacyPostEnum, ReactionEnum } from "../../common/enum/post.enum";


const ReactionSchema = new mongoose.Schema<IReaction>({

    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    reaction: { type: Number, enum: ReactionEnum, default: ReactionEnum.LIKE }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
})
const PostSchema = new mongoose.Schema<IPost>({
    folderId: { type: Number, required: true },
    sharedBy: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    mentions: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    allowShare: Boolean,
    attachments: [String],
    content: { type: String, required: function (this) { return !this.attachments?.length } },
    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    reaction: [ReactionSchema],
    privacy: { type: Number, enum: PrivacyPostEnum, default: PrivacyPostEnum.PUBLIC }
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
})



export const PostModel = mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema)
export type HPost = HydratedDocument<IPost>

