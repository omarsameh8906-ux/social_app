import { DB_Repository } from "./base.repository";
import { IPost } from "../interface";
import { PostModel } from "../../DB/model";



export class PostRepository extends DB_Repository<IPost> {
    constructor() {
        super(PostModel)
    }


}