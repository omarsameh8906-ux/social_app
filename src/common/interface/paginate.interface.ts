import { FlattenMaps, HydratedDocument } from "mongoose";
export interface IPaginate<T> {
    count:number;
    limit:number ; 
    pages:number  ;
    currentPage:number ;
    docs:HydratedDocument<T>[] | FlattenMaps<T>[] ;

}