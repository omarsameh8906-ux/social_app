import mongoose, { AnyKeys, CreateOptions, DeleteResult, FlattenMaps, HydratedDocument, Model, MongooseUpdateQueryOptions, ProjectionType, QueryFilter, QueryOptions, QueryWithHelpers, UpdateQuery, UpdateWithAggregationPipeline, UpdateWriteOpResult } from "mongoose";
import { IPaginate } from "../interface";



export abstract class DB_Repository<TRawDocType> {
    constructor(protected model: Model<TRawDocType>) { }

    async create({ data }: { data: AnyKeys<TRawDocType> }): Promise<HydratedDocument<TRawDocType>>;
    async create({ data, options }: { data: AnyKeys<TRawDocType>[], options?: CreateOptions }): Promise<HydratedDocument<TRawDocType>[]>
    async create({ data, options }: { data: AnyKeys<TRawDocType> | AnyKeys<TRawDocType>[], options?: CreateOptions | undefined }): Promise<HydratedDocument<TRawDocType>[] | HydratedDocument<TRawDocType>> {
        return await this.model.create(data as any, options)
    }
    async createOne({
        data,
        options
    }: {
        data: AnyKeys<TRawDocType>;
        options?: CreateOptions;
    }): Promise<HydratedDocument<TRawDocType>> {
        const [doc] = await this.create({
            data: [data],
            options: options ?? {}
        });

        return doc as HydratedDocument<TRawDocType>;
    }

    // find 
    async find(
        {
            filter,
            projection,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> & { lean: false } | null | undefined
        }
    ): Promise<HydratedDocument<TRawDocType>[]>

    async find(
        {
            filter,
            projection,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> & { lean: true } | null | undefined
        }
    ): Promise<FlattenMaps<TRawDocType>[]>
    async find(
        {
            filter = {},
            projection,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> | null | undefined
        }
    ): Promise<HydratedDocument<TRawDocType>[] | FlattenMaps<TRawDocType>[]> {
        const doc = this.model.find(filter, projection)
        if (options?.lean) {
            doc.lean()
        }
        if (options?.skip) {
            doc.skip(options.skip)
        }
        if (options?.sort) {
            doc.sort(options.sort)
        }
        if (options?.limit) {
            doc.limit(options.limit)
        }
        return await doc.exec()
    }











    // findOne  
    async findOne(
        {
            filter,
            projection,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> & { lean: false } | null | undefined
        }
    ): Promise<HydratedDocument<TRawDocType> | null | undefined>;
    async findOne(
        {
            filter,
            projection,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> & { lean: true } | null | undefined
        }
    ): Promise<FlattenMaps<TRawDocType> | null | undefined>;

    async findOne(
        {
            filter = {},
            projection,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> | null | undefined
        }
    ): Promise<HydratedDocument<TRawDocType> | FlattenMaps<TRawDocType> | null | undefined> {
        const doc = this.model.findOne(filter, projection)
        if (options?.lean) {
            doc.lean()
        }
        return await doc.exec()
    }



    // findById
    async findById(
        {
            id,
            projection,
            options
        }: {
            id: mongoose.Types.ObjectId,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> & { lean: false } | null | undefined
        }
    ): Promise<HydratedDocument<TRawDocType> | null | undefined>;
    async findById(
        {
            id,
            projection,
            options
        }: {
            id: mongoose.Types.ObjectId,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> & { lean: true } | null | undefined
        }
    ): Promise<FlattenMaps<TRawDocType> | null | undefined>;

    async findById(
        {
            id,
            projection,
            options
        }: {
            id: mongoose.Types.ObjectId,
            projection?: ProjectionType<TRawDocType> | null | undefined,
            options?: QueryOptions<TRawDocType> | null | undefined
        }
    ): Promise<HydratedDocument<TRawDocType> | FlattenMaps<TRawDocType> | null | undefined> {
        const doc = this.model.findById(id, projection)
        if (options?.lean) {
            doc.lean()
        }
        return await doc.exec()
    }


    // updateOne
    async updateOne(
        {
            filter,
            update,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<UpdateWriteOpResult>;


    async updateOne(
        {
            filter,
            update,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<UpdateWriteOpResult> {

        return this.model.updateOne(filter, update, options)
    }

    // updateMany
    async updateMany(
        {
            filter,
            update,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<UpdateWriteOpResult>;


    async updateMany(
        {
            filter,
            update,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            update: UpdateQuery<TRawDocType> | UpdateWithAggregationPipeline,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<UpdateWriteOpResult> {

        return this.model.updateMany(filter, update, options)
    }

    // findByIdAndUpdate
    async findByIdAndUpdate(
        {
            id,
            update,
            options
        }: {
            id: mongoose.Types.ObjectId,
            update: UpdateQuery<TRawDocType>,
            options?: QueryOptions<TRawDocType> | null
        }
    ): Promise<HydratedDocument<TRawDocType> | undefined | null> {

        return await this.model.findByIdAndUpdate(id, update, options)
    }



    // findOneAndUpdate
    async findOneAndUpdate(
        {
            filter,
            update,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            update: UpdateQuery<TRawDocType>,
            options?: QueryOptions<TRawDocType> | null
        }
    ): Promise<HydratedDocument<TRawDocType> | undefined | null> {

        return await this.model.findOneAndUpdate(filter, update, { returnDocument: "after", ...options })
    }

    //deleteOne
    async deleteOne(
        {
            filter,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<DeleteResult>;


    async deleteOne(
        {
            filter,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<DeleteResult> {

        return this.model.deleteOne(filter, options)
    }


    // deleteMany
    async deleteMany(
        {
            filter,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<DeleteResult>;


    async deleteMany(
        {
            filter,
            options
        }: {
            filter: QueryFilter<TRawDocType>,
            options?: MongooseUpdateQueryOptions<TRawDocType> | null
        }
    ): Promise<DeleteResult> {

        return this.model.deleteMany(filter, options)
    }








    // findByIdAndDelete
    async findByIdAndDelete(
        {
            id,
        }: {
            id: mongoose.Types.ObjectId,
        }
    ): Promise<HydratedDocument<TRawDocType> | undefined | null> {

        return await this.model.findByIdAndDelete(id)
    }


    // findOneAndDelete
    async findOneAndDelete(
        {
            filter,
        }: {
            filter: QueryFilter<TRawDocType>,
        }
    ): Promise<HydratedDocument<TRawDocType> | undefined | null> {

        return await this.model.findOneAndDelete(filter)
    }






    async countDocument({
        filter = {}
    }: {
        filter: QueryFilter<TRawDocType>
    }) {
        return await this.model.countDocuments(filter);

    }
    async paginate({
        filter = {},
        options = {},
        page = 1,
        limit = 5,


    }: {
        filter: QueryFilter<TRawDocType>,
        options?: QueryOptions<TRawDocType> | null | undefined,
        page: number,
        limit: number
    }): Promise<IPaginate<TRawDocType>> {

        const skip = (page - 1) * limit;
        const count = await this.model.countDocuments(filter)
        const pages = Math.ceil(count / limit)
        const docs = await this.model.find({
            filter,
            options: {
                skip,
                limit,
                ...options,
            }


        })


        return { count, limit, pages, currentPage: page, docs };
    }


    async insertMany({ data }: { data: AnyKeys<TRawDocType>[] }) {
        return await this.model.insertMany(data)
    }















}






