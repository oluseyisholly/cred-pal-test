/** @format */

import { IAdmin } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"
import { Op, Sequelize } from "sequelize"

class AdminService extends BaseRepository<IAdmin> {
    constructor(params: Partial<IAdmin>) {
        super(db.Admin, params)
    }

    async getAdminByNotification(ids?: Array<string>, validate = true) {
        const admins = await db.Admin.findAll({
            where: {
                ...(validate && { emailNotification: true }),
                ...(ids?.length && { id: { [Op.in]: ids } }),
            },
            attributes: ["firstName", "lastName", "email"],
            raw: true,
        }).catch(e => {
            throw e
        })

        return admins
    }

    public async getAdminByRoleIds(roleIds: string[]) {
        return db.Admin.findAll({
            where: {
                roleId: {
                    [Op.in]: roleIds,
                },
            },
        })
    }

    getAdmin(item: IAdmin) {
        return {
            id: item.id,
            firstName: item.firstName,
            lastName: item.lastName,
            email: item.email,
            phoneNumber: item.phoneNumber,
            gender: item.gender,
            city: item.meta?.city || null,
            country: item.meta?.country || null,
            role: item.roleId,
            roleData: item.role,    
            roleId: item.roleId,
            createdAt: item.createdAt,
            isActive: item.isActive,
            countryCode: item.meta?.countryCode || "",
            agentCode: item.agentCode || null,
        }
    }

    async findByPhoneOrEmail(phoneNumber: string, email: string) {
        return await db.Admin.findOne({
            where: {
                [Op.or]: [{ phoneNumber: phoneNumber }, { email: email }],
            },
        })
    }

    async getAgentSummary(limit?: number, next?: string, prev?: string) {
        return this.findAll(
            {
                [Op.and]: [
                    // Only agents with completed onboarding
                    Sequelize.literal(`EXISTS (
                        SELECT 1 FROM zold_agent_onboarding ao
                        WHERE ao."agentId" = zold_admins.id
                          AND ao.status = 'completed'
                          AND ao."deletedAt" IS NULL
                    )`),
                ],
            },
            limit,
            next,
            prev,
            [["createdAt", "DESC"]],
            [
                {
                    model: db.Role,
                    as: "role",
                    attributes: ["name"],
                    required: false,
                },
            ],
            [
                "id",
                "agentCode",
                "firstName",
                "lastName",
                "email",
                "phoneNumber",
                "isActive",
                "createdAt",
                [
                    Sequelize.literal(`(
                        SELECT COUNT(*) 
                        FROM zold_investors 
                        WHERE (zold_investors.agent = zold_admins.id OR zold_investors."agentCodefk" = zold_admins."agentCode")
                        AND zold_investors."deletedAt" IS NULL
                    )`),
                    "noOfInvestors",
                ],
                [
                    Sequelize.literal(`(
                        SELECT COALESCE(SUM(amount), 0) 
                        FROM zold_transactions 
                        INNER JOIN zold_investors ON zold_transactions."investorId" = zold_investors.id
                        WHERE (zold_investors.agent = zold_admins.id OR zold_investors."agentCodefk" = zold_admins."agentCode")
                        AND zold_investors."deletedAt" IS NULL
                        AND zold_transactions."deletedAt" IS NULL
                    )`),
                    "totalTransactions",
                ],
                // [
                //     Sequelize.fn(
                //         "SUM",
                //         Sequelize.col("investors->transaction.commission")
                //     ),
                //     "totalCommission",
                // ],
            ],
            ["zold_admins.id", "zold_admins.agentCode", "zold_admins.firstName", "zold_admins.lastName", "zold_admins.email", "zold_admins.phoneNumber", "zold_admins.isActive", "zold_admins.createdAt", "zold_admins.roleId", "role.id", "role.name"]
        )
    }
}

export default AdminService
