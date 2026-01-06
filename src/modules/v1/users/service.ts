/** @format */

import { IUser } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { QueryTypes, WhereOptions } from "sequelize"
import { downloadSQL } from "./sql"

class UserService extends BaseRepository<IUser> {
    constructor(params: WhereOptions<Partial<IUser>>) {
        super(db.User, params)
    }

    public async downloadRecords(search: string): Promise<IUser[]> {
        const result = await db.sequelize.query(downloadSQL(search), {
            replacements: {
                search,
            },
            type: QueryTypes.SELECT,
        })

        // @ts-ignore
        return result
    }

    public getUser(user: IUser) {
        return {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            defaultAddress: user.defaultAddress,
            phoneNumber: user.phoneNumber,
            countryCode: user.countryCode,
            isActive: user.isActive,
            verified: user.verified,
        }
    }
}

export default UserService
