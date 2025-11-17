/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, ISettlement } from "../../../types"

interface SettlementInstance extends Model<ISettlement>, ISettlement {}

export default function Settlement(sequelize: Sequelize) {
    const Settlement = sequelize.define<SettlementInstance, ISettlement>(
        "zold_settlements",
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
            accountNumber: {
                allowNull: true,
                type: DataTypes.STRING,
            },
            amount: {
                allowNull: true,
                type: DataTypes.FLOAT,
            },
            meta: {
                allowNull: true,
                type: DataTypes.JSONB,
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
            indexes: [{ unique: true, fields: ["id", "accountNumber"] }],
        }
    ) as AssociateableModel<ISettlement>

    //@ts-ignore
    Settlement.paginate = makePaginate(Settlement)

    return Settlement
}
