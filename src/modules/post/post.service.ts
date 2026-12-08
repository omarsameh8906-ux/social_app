import { FriendRequestEnum } from "../../common/enum";
import { BadRequestException, ConflictRequestException, NotFoundRequestException } from "../../common/exception";
import { IFriendRequest } from "../../common/interface/friend.request.interface";
import { FriendRequestRepository, PostRepository, UserRepository } from "../../common/repository";
import { CacheService, cloudService, CloudService, JwtPayloadType, tokenService, TokenService } from "../../common/service";
import cacheService from "../../common/service/cache.service";
import { IFile } from "../../common/types";
import { createOtp } from "../../common/utlis";

import { HUser } from "../../DB/model";
import { createPostDto, SendFriendRequestDto, updatePostDto } from "./dto/post.dto";


export class PostService {
    private readonly friendRequestRepository: FriendRequestRepository
    private readonly postRepository: PostRepository
    private readonly userRepository: UserRepository
    private readonly cloudService: CloudService

    constructor() {
        this.friendRequestRepository = new FriendRequestRepository()
        this.postRepository = new PostRepository()
        this.userRepository = new UserRepository()
        this.cloudService = cloudService
    }

    async create({ allowShare, privacy, content, mentions }: createPostDto["body"], user: HUser, files: IFile[]=[]): Promise<any> {

        const folderId = createOtp()
        let attachments: string[] = []
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
            throw new NotFoundRequestException("some of mentioned account not exist")
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({ files, path: `post/${folderId}` })
        }
        const post = await this.postRepository.createOne({
            data: {
                folderId,
                content,
                attachments,
                allowShare,
                createdBy: user._id,
                privacy,
                mentions
            }
        })
        return post
    }
        async update({postId}:updatePostDto['params'],{
            removeAttachments=[] ,
            removeMentions=[],
            allowShare,
            privacy,
            content,
            mentions=[]
         }: updatePostDto["body"], user: HUser, files: IFile[]=[]): Promise<any> {

            if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
            throw new NotFoundRequestException("some of mentioned account not exist") }
            
        const post = await this.postRepository.findOne({
                filter:{_id:postId , createdBy:user._id}
            })
            if(!post){
                throw new NotFoundRequestException("Invalid postId")
            }

        removeAttachments = removeAttachments.filter(ele=> post.attachments.includes(ele))
            const postAttachmentsLength = post.attachments.length + files?.length - removeAttachments.length
            if(postAttachmentsLength > 3){
                throw new BadRequestException("post cannot hold more than 3 files")
            }

        const postContent = content ?? post.content
            if(!postContent.length && postAttachmentsLength < 1){
                throw new BadRequestException("post cannot be empty")
            }
            let newAttachments:string[] = [];
            if(files.length){
                newAttachments = await this.cloudService.uploadAssets({files , path:`post/${post.folderId}`})
            }
        const uPost = await this.postRepository.findOneAndUpdate({
                filter:{_id:postId , createdBy:user._id},
                update:{
                    content: postContent ,
                    allowShare: allowShare ?? post.allowShare,
                    privacy: privacy ?? post.privacy
                }
            })
        
        return 
    }
}


export const postService = new PostService()