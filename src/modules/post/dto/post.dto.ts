import z from "zod";
import { acceptFriendRequest, createPost, sendFriendRequest, updatePost } from "../post.validation";

export type createPostDto = z.infer<ReturnType<typeof createPost>>
export type updatePostDto = z.infer<ReturnType<typeof updatePost>>
export type SendFriendRequestDto = z.infer<ReturnType<typeof sendFriendRequest>>['body']
export type AcceptFriendRequestDto = z.infer<ReturnType<typeof acceptFriendRequest>>['params']