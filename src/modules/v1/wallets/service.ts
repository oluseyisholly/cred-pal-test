/** @format */

import { IWallet } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { totalBalanceSQL } from "./sql"

class WalletService extends BaseRepository<IWallet> {
    constructor(params: Partial<IWallet>) {
        super(db.Wallet, params)
    }

    public async getTotalBalance(): Promise<number> {
        const result = await db.sequelize.query(totalBalanceSQL);

        // @ts-ignore
        return result[0][0]?.total_balance as number
    }
}

export default WalletService
