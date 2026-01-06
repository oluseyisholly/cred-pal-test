/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { IDistrict } from "../../../types"

interface DistrictInstance extends Model<IDistrict>, IDistrict {}

export default function District(sequelize: Sequelize) {
    const District = sequelize.define<DistrictInstance, IDistrict>(
        "zold_districts",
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
            name: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            districtNumber: {
                allowNull: true,
                type: DataTypes.INTEGER,
            },
            romanNumeral: {
                allowNull: false,
                type: DataTypes.STRING,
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
            indexes: [{ unique: true, fields: ["email", "DistrictId"] }],
        }
    ) 

    //@ts-ignore
    District.paginate = makePaginate(District)

    return District
}
