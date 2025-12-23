/** @format */

import { ICreditTransaction } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"

class CreditTransactionService extends BaseRepository<ICreditTransaction> {
    constructor(params: Partial<ICreditTransaction>) {
        super(db.CreditTransaction, params)
    }
}

export default CreditTransactionService
