/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { IKYC } from "../../../types"

interface KYCInstance extends Model<IKYC>, IKYC {}

export default function KYC(sequelize: Sequelize) {
    const KYC = sequelize.define<KYCInstance, IKYC>(
        "zold_kycs",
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
            status: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            bvn: {
                type: DataTypes.STRING,
            },
            nin: {
                type: DataTypes.STRING,
            },
            photo: {
                type: DataTypes.STRING,
            },
            investor: {
                allowNull: false,
                type: DataTypes.UUID,
            },
            documents: {
                type: DataTypes.JSONB,
            },
            nextOfKin: {
                type: DataTypes.JSONB,
            },
            employer: {
                type: DataTypes.JSONB,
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
                { unique: true, fields: ["id", "investor", "bvn", "nin"] },
            ],
        }
    )

    //@ts-ignore
    KYC.paginate = makePaginate(KYC)
    return KYC
}
