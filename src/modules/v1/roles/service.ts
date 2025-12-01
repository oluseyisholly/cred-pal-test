/** @format */

import { IRole } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"

class RoleService extends BaseRepository<IRole> {
    constructor({ id = "", name = "", adminId = "" }) {
        super(db.Role, { id, name, adminId })
    }

    public async findCanApproveBusinessPlan(
        state: string,
        lga: string,
        facility: string
    ) {
        const roles = await this.findAll({}, 100)
        //@ts-ignore
        let investorRoles = roles.edges.filter(edge =>
            edge.permission.find(
                //@ts-ignore
                per => per.module === "Investors"
            )
        )

        return investorRoles
    }
}

export default RoleService
