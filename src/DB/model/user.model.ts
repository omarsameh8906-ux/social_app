import mongoose, { HydratedDocument } from "mongoose";
import { AccountStatusEnum, GenderEnum, ProviderEnum, RoleEnum } from "../../common/enum";
import { IUser } from "../../common/interface";



const userSchema = new mongoose.Schema<IUser>({
    firstName: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 25
    },
    lastName: {
        type: String,
        required: true,
        minLength: 2,
        maxLength: 25
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: function (): boolean {
            return this.provider == ProviderEnum.SYSTEM
        },
    },
    gender: {
        type: Number,
        enum: GenderEnum,
        default: GenderEnum.MALE
    },
    role: {
        type: Number,
        enum: RoleEnum,
        default: RoleEnum.USER

    },
    provider: {
        type: Number,
        enum: ProviderEnum,
        default: ProviderEnum.SYSTEM
    },
    friends: [{ type: mongoose.Types.ObjectId, ref: 'User' }],
    phone: String,
    DOB: Date,
    confirmEmail: Date,
    image: String,
    coverImage: [String],
    changeCredentialsTime: Date,
    status: { type: Number, enum: AccountStatusEnum, default: AccountStatusEnum.ACTIVE },
    changeStatusAt: Date
}, {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true,
    autoIndex: true
})

userSchema.virtual("username").set(function (value) {
    const [firstName, lastName]: string[] = value?.split(" ") || [];
    this.set({ firstName, lastName })
}).get(function () {
    return `${this.firstName} ${this.lastName}`
})



// userSchema.pre('save', async function () {
//     if (this.isModified("password")) {
//         this.password = await hash(this.password)
//     }
//     if (this.isModified("phone")) {
//         this.phone = await encrypt(this.phone as string)
//     }
// })

userSchema.pre(["findOne", "updateMany", "findOneAndUpdate"], function () {
    const query = this.getFilter();
    const update = this.getUpdate() as Record<string, any> | undefined;

    const status = update?.status ?? 
        (update?.$set as Record<string, any> | undefined)?.status;

    if (status === AccountStatusEnum.ACTIVE) {
        this.setQuery({
            ...query,
            status: { $eq: AccountStatusEnum.ARCHIVE }
        });
    } else if (status === AccountStatusEnum.ARCHIVE) {
        this.setQuery({
            ...query,
            status: { $ne: AccountStatusEnum.ARCHIVE }
        });
    }

    if (status === undefined && query.paranoid !== false) {
        this.setQuery({
            ...query,
            status: { $ne: AccountStatusEnum.ARCHIVE }
        });
    }

    this.setUpdate({
        ...update,
        ...(status !== undefined ? { changeStatusAt: new Date() } : {})
    });
});
userSchema.pre(["deleteOne", "deleteMany", "findOneAndDelete"], function () {
    const query = this.getFilter();
    if (!query.force) {
        this.setQuery({ ...query, status: { $eq: AccountStatusEnum.ARCHIVE } })
    }

})
userSchema.pre("insertMany", function (docs: HUser[]) {

})
export const userModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema)
export type HUser = HydratedDocument<IUser>

