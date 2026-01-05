/** @format */

import { ICreditTransaction } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { WhereOptions } from "sequelize"


class CreditTransactionService extends BaseRepository<ICreditTransaction> {
    constructor(params: WhereOptions<Partial<ICreditTransaction>>) {
        super(db.CreditTransaction, params)
    }
}

export default CreditTransactionService
