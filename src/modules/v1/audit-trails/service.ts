/** @format */

import { IAuditTrail } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"

class AuditTrailService extends BaseRepository<IAuditTrail> {
    constructor(params: Partial<IAuditTrail>) {
        super(db.AuditTrail, params)
    }
}

export default AuditTrailService
