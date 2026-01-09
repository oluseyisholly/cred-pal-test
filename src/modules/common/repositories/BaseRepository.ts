/** @format */

import { addDays } from "date-fns"
import {
    FindAttributeOptions,
    FindOptions,
    Includeable,
    Op,
    Transaction,
    WhereOptions,
} from "sequelize"
import { IPaginator, PaginateResponse } from "../../../types"

class BaseRepository<T> {
    protected model: any

    private finderOptions: WhereOptions<Partial<T>>

    private composeFinder(params: WhereOptions<Partial<T>>) {
        const isValidValue = (value: string) =>
            value !== "" && value !== undefined

        Object.entries(params).forEach(([key, value]) => {
            if (!isValidValue(value as string)) {
                delete (params as any)[key]
            }
        })

        return params
    }

    constructor(model: any, finderOptions: WhereOptions<Partial<T>>) {
        this.model = model
        this.finderOptions = this.composeFinder(finderOptions)
    }

    public async create(params: T, transaction?: Transaction): Promise<T> {
        return this.model.create(params, {
            ...(transaction && { transaction }),
        })
    }

    public async bulkCreate(
        params: T[],
        transaction?: Transaction
    ): Promise<T> {
        return this.model.bulkCreate(params, {
            ...(transaction && { transaction }),
        })
    }

    public async update(
        param: Partial<T>,
        transaction?: Transaction
    ): Promise<T> {
        // console.log("finder: ", this.finderOptions)
        await this.model.update(param, {
            where: this.finderOptions,
            ...(transaction && { transaction }),
        })
        // console.log({ updated })

        return this.model.findOne({ where: this.finderOptions })
    }

    public async findOne(
        include?: Includeable | Includeable[],
        transaction?: Transaction,
        attributes?: FindAttributeOptions,
        group?: string | string[] | undefined
    ): Promise<T | null> {
        return this.model.findOne({
            where: this.finderOptions,
            order: [["createdAt", "DESC"]],
            ...(include && { include }),
            ...(group && { group }),
            ...(attributes && { attributes }),
            ...(transaction && { transaction }),
            subQuery: false,
        })
    }

    public async countDocuments(
        fromDate?: string,
        toDate?: string
    ): Promise<number | null> {
        return this.model.count({
            where: {
                ...this.finderOptions,
                ...(fromDate &&
                    toDate && {
                        createdAt: {
                            [Op.gte]: new Date(fromDate),
                            [Op.lt]: addDays(new Date(toDate), 1),
                        },
                    }),
            },
        })
    }

    public async delete(transaction?: Transaction): Promise<T | null> {
        return this.model.destroy({
            where: this.finderOptions,
            ...(transaction && { transaction }),
        })
    }

    public async getAll(options: Partial<FindOptions<T>>) {
        return await this.model.findAll({
            where: this.finderOptions,
            raw: true,
            ...options,
        })
    }

    public async sum(
        field: keyof T,
        params?: WhereOptions<Partial<T>>,
        fromDate?: string,
        toDate?: string
    ): Promise<number> {
        const result = await this.model.sum(field as string, {
            where: {
                ...this.finderOptions,
                ...(params || {}),
                ...(fromDate && toDate
                    ? {
                          createdAt: {
                              [Op.gte]: new Date(fromDate),
                              [Op.lt]: addDays(new Date(toDate), 1),
                          },
                      }
                    : {}),
            },
        })

        return result || 0
    }

    public async count(
        params?: WhereOptions<Partial<T>>,
        fromDate?: string,
        toDate?: string
    ): Promise<number> {
        return this.model.count({
            where: {
                ...this.finderOptions,
                ...(params || {}),
                ...(fromDate &&
                    toDate && {
                        createdAt: {
                            [Op.gte]: new Date(fromDate),
                            [Op.lt]: addDays(new Date(toDate), 1),
                        },
                    }),
            },
        })
    }

    public async findAll(
        params: WhereOptions<Partial<T>>,
        limit?: number,
        next = "",
        prev = "",
        order?: string[][],
        include?: Includeable | Includeable[],
        attributes?: FindAttributeOptions,
        group?: string[] | string
    ) {
        const datas = await this.paginate({
            query: { ...params },
            limit,
            prev,
            next,
            order,
            include,
            group,
            attributes,
        })
        const result = datas.edges.map((data: any) => {
            const obj = {
                ...data.node.toJSON(),
            }

            return obj as T
        })

        return {
            edges: [...result],
            pageInfo: datas.pageInfo,
            totalCount: datas.totalCount,
        }
    }

    private async paginate(
        params: IPaginator<Partial<T>>
    ): Promise<PaginateResponse<T>> {
        const { query, next, prev, limit, attributes, order, include, group } =
            params

        return this.model.paginate({
            where: query,
            ...(next && { after: next }),
            ...(prev && { before: prev }),
            ...(limit && { limit }),
            ...(attributes && { attributes }),
            order: order || [["createdAt", "DESC"]],
            ...(include && { include }),
            ...(group && { group }),
            subQuery: false,
        })
    }
}

export default BaseRepository
