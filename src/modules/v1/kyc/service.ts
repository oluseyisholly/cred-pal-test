/** @format */

import { IKYC } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"


class KYCService extends BaseRepository<IKYC> {
    constructor(params: Partial<IKYC>) {
        super(db.Kyc, params)
    }
}

export default KYCService
