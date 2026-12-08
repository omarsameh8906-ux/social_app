import { DB_Repository } from "./base.repository";
import { IFriendRequest } from "../interface/friend.request.interface";
import { friendRequestModel } from "../../DB/model/friend.request.model";

export class FriendRequestRepository extends DB_Repository<IFriendRequest> {
    constructor() {
        super(friendRequestModel);
    }
}