/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, IDriver } from "../../../types"

interface DriverInstance extends Model<IDriver>, IDriver {}

export default function Driver(sequelize: Sequelize) {
    const Driver = sequelize.define<DriverInstance, IDriver>(
        "zold_drivers",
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
            firstName: {
                allowNull: true,
                type: DataTypes.STRING,
            },
            lastName: {
                allowNull: true,
                type: DataTypes.STRING,
            },
            email: {
                allowNull: false,
                unique: true,
                type: DataTypes.STRING,
            },
            phoneNumber: {
                allowNull: false,
                unique: true,
                type: DataTypes.STRING,
            },
            countryCode: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            password: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            driverId: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            isActive: {
                defaultValue: true,
                type: DataTypes.BOOLEAN,
            },
            verified: {
                type: DataTypes.BOOLEAN,
            },
            lastLoginDate: {
                allowNull: true,
                type: DataTypes.DATE,
            },
            profilePhoto: {
                allowNull: true,
                type: DataTypes.STRING,
            },
            meta: {
                type: DataTypes.JSONB,
            },
            defaultAddress: {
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
            indexes: [{ unique: true, fields: ["email", "driverId"] }],
        }
    ) as AssociateableModel<IDriver>

    //@ts-ignore
    Driver.paginate = makePaginate(Driver)

    return Driver
}
