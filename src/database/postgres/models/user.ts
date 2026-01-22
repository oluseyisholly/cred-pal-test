/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, IUser } from "../../../types"

interface UserInstance extends Model<IUser>, IUser {}

export default function User(sequelize: Sequelize) {
    const User = sequelize.define<UserInstance, IUser>(
        "zold_users",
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
                allowNull: true,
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
            creditBalance: {
                type: DataTypes.DECIMAL(12, 2),
                allowNull: false,
                defaultValue: 0,
                validate: {
                    min: 0,
                },
            },
            profilePhoto: {
                allowNull: true,
                type: DataTypes.STRING,
            },
            type: {
                allowNull: true,
                defaultValue: 'personal',
                type: DataTypes.STRING,
            },
            meta: {
                type: DataTypes.JSONB,
            },
            district: {
                type: DataTypes.JSONB,
            },
            defaultAddress: {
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
            indexes: [{ unique: true, fields: ["email", "phoneNumber"] }],
        }
    ) as AssociateableModel<IUser>

    //@ts-ignore
    User.paginate = makePaginate(User)

    return User
}
