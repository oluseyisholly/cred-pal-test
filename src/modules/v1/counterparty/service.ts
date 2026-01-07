/** @format */

import { ICounterparty } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { WhereOptions } from "sequelize"


class CounterPartyService extends BaseRepository<ICounterparty> {
    constructor(params: WhereOptions<Partial<ICounterparty>>) {
        super(db.Counterparty, params)
    }
}

export default CounterPartyService
