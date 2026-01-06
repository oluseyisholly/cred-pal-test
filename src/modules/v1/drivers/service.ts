/** @format */

import { IDriver } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { WhereOptions } from "sequelize"

class DriverService extends BaseRepository<IDriver> {
    constructor(params: WhereOptions<Partial<IDriver>>) {
        super(db.Driver, params)
    }

    public getDriver(driver: IDriver) {
        return {
            firstName: driver.firstName,
            lastName: driver.lastName,
            email: driver.email,
            phoneNumber: driver.phoneNumber,
            countryCode: driver.countryCode,
            isActive: driver.isActive,
            verified: driver.verified,
            defaultAddress: driver.defaultAddress
        }
    }
}

export default DriverService
