import mongoose from "mongoose";
import { FriendRequestEnum, logoutEnum } from "../../common/enum";
import { BadRequestException, ConflictRequestException, NotFoundRequestException } from "../../common/exception";
import { IUser } from "../../common/interface";
import { IFriendRequest } from "../../common/interface/friend.request.interface";
import { FriendRequestRepository, UserRepository } from "../../common/repository";
import { CacheService, cloudService, CloudService, JwtPayloadType, tokenService, TokenService } from "../../common/service";
import cacheService from "../../common/service/cache.service";
import { IFile } from "../../common/types/multer.types";
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config";
import { HUser } from "../../DB/model";
import { friendRequestModel } from "../../DB/model/friend.request.model";
import { AcceptFriendRequestDto, SendFriendRequestDto } from "./dto/user.dto";


export class UserService {
    private readonly friendRequestRepository : FriendRequestRepository
    private readonly tokenService: TokenService
    private readonly cacheService: CacheService
    private readonly userRepository: UserRepository
    private readonly cloudService: CloudService

    constructor() {
        this.friendRequestRepository = new FriendRequestRepository()
        this.tokenService = tokenService
        this.cacheService = cacheService
        this.userRepository = new UserRepository()
        this.cloudService = cloudService
    }
    async profileImage(file:IFile , user:HUser):Promise<IUser> {
        const oldImage = user.image
     const {Key} = await this.cloudService.uploadLargeAsset({file,path:`User/${user._id.toString()}/profile`})
     user.image = Key as string
        await user.save();
        if(oldImage?.length){
            await this.cloudService.deleteAsset({Key:oldImage})
        }
        return user.toJSON()
    }
     async profileCoverImages(files:IFile[] , user:HUser):Promise<IUser> {
        const oldCover = user.coverImage || []
      user.coverImage = await this.cloudService.uploadAssets({files,path:`User/${user._id.toString()}/profile/cover`})
        await user.save();
        if(oldCover?.length){
            await this.cloudService.deleteAssets({Keys:oldCover})
        }
        return user.toJSON()
    }
    async rotateToken(payload: JwtPayloadType, user: HUser, issuer: string) {
        const accessExpiresIn = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000
        const currentTime = Date.now() + (30 * 60000);
        if (currentTime < accessExpiresIn) {
            throw new ConflictRequestException("sorry we cannot create new login credentials while current access token still within valid range")
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer })
        await this.tokenService.createRevokeToken({ payload })
        return data
    }
    async logout(payload: JwtPayloadType, user: HUser, { action = logoutEnum.DEVICE }: { action: logoutEnum }) {
        switch (action) {
            case logoutEnum.ALL:
                user.changeCredentialsTime = new Date();
                await user.save()
                await this.cacheService.del({ key: await this.cacheService.keys({ prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub }) }) })
                break;
            default:
                await this.tokenService.createRevokeToken({ payload })
                break;
        }
        return
    }
async sendFriendRequest({ receivedId, note }: SendFriendRequestDto,user: HUser): Promise<IFriendRequest> {

    if(receivedId.toString() == user._id.toString()){
        throw new ConflictRequestException("you cannot send friend request to yourself")
    }

    const receiver = await this.userRepository.findOne({
        filter: {_id: receivedId}
    });

    if (!receiver) {
        throw new NotFoundRequestException("Invalid receiver account");
    }

    const checkRequestDuplicated = await this.friendRequestRepository.findOne({
        filter: {
      
                senderId:{$in: [user._id , receivedId ]},
                receiverId:{$in: [user._id , receivedId ]}
            
        }
    });

    if (checkRequestDuplicated) {
        throw new ConflictRequestException("Friend request already exists");
    }

    const request = await this.friendRequestRepository.create({
    data: {
        senderId: user._id,
        receiverId: receiver._id,
        note,
        status: FriendRequestEnum.PENDING
    }
});

    return request.toJSON();
}
    async acceptFriendRequest({friendRequestId}:AcceptFriendRequestDto, user:HUser): Promise<IFriendRequest> {

    const request = await this.friendRequestRepository.findOneAndUpdate({
        filter: {
        _id: friendRequestId,
        status: FriendRequestEnum.PENDING,
        receiverId: user._id
        },
        update:{
            status:FriendRequestEnum.ACCEPTED
        }
    });

    if (!request) {
        throw new NotFoundRequestException("Invalid Request");
    }
 
    await Promise.all([
        this.userRepository.updateOne({
            filter:{_id: request.senderId},
            update:{
                $addToSet:{friends:request.receiverId}
            }
        }),
        this.userRepository.updateOne({
            filter:{_id: request.receiverId},
            update:{
                $addToSet:{friends:request.senderId}
            }
        })
    ])

    return request.toJSON();
}
    async cancelFriendRequest({friendRequestId}:AcceptFriendRequestDto, user:HUser): Promise<IFriendRequest> {

    const request = await this.friendRequestRepository.findOneAndDelete({
        filter: {
        _id: friendRequestId,
        status: FriendRequestEnum.PENDING,
        $or:[{senderId:user._id}, {receiverId:user._id}]
        },
  
    });

    if (!request) {
        throw new NotFoundRequestException("Invalid Request");
    }
 


    return request.toJSON();
}
}

export const userService = new UserService()