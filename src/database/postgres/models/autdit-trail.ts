/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, IAuditTrail } from "../../../types"

interface AuditTrailInstance extends Model<IAuditTrail>, IAuditTrail {}

export default function AuditTrail(
    sequelize: Sequelize
): AssociateableModel<IAuditTrail> {
    const AuditTrail = sequelize.define<AuditTrailInstance, IAuditTrail>(
        "zold_auditTrails",
        {
            id: {
                unique: true,
                primaryKey: true,
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                validate: {
                    isUUID: {
                        args: 4,
                        msg: "id must be uuid",
                    },
                },
            },
            adminId: {
                type: DataTypes.UUID,
            },
            investorId: {
                type: DataTypes.UUID,
            },
            activity: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            meta: {
                type: DataTypes.JSON,
            },
            createdAt: {
                allowNull: false,
                type: DataTypes.DATE,
            },
            updatedAt: {
                allowNull: false,
                type: DataTypes.DATE,
            },
            deletedAt: {
                type: DataTypes.DATE,
            },
        },
        {
            paranoid: true,
            updatedAt: true,
            deletedAt: true,
            indexes: [
                { unique: true, fields: ["id", "adminId", "investorId"] },
            ],
        }
    ) as AssociateableModel<IAuditTrail>

    //@ts-ignore
    AuditTrail.paginate = makePaginate(AuditTrail)

    AuditTrail.associate = models => {
        AuditTrail.belongsTo(models.Admin, {
            foreignKey: "adminId",
            as: "admin",
        })
    }

    return AuditTrail
}
