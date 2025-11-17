/** @format */

import { ITransaction } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { graphQuery, totalTransactionAmount } from "./sql";

export class TransactionService extends BaseRepository<ITransaction> {
    constructor(params: Partial<ITransaction>) {
        super(db.Transaction, params)
    }

    public async getTotalAmount(): Promise<number> {
        const result = await db.sequelize.query(totalTransactionAmount);

        // @ts-ignore
        return result[0][0]?.total_balance as number
    }

    public async getGraph() {
        const result = await db.sequelize.query(graphQuery);

        return result;
    }
}
