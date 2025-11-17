/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, IUser } from "../../../types"

interface UserInstance extends Model<IUser>, IUser {}

export default function User(sequelize: Sequelize) {
    const User = sequelize.define<UserInstance, IUser>(
        "zold_Users",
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
                allowNull: false,
                type: DataTypes.STRING,
            },
            lastName: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            email: {
                allowNull: false,
                unique: true,
                type: DataTypes.STRING,
            },
            phoneNumber: {
                type: DataTypes.STRING,
            },
            password: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            isActive: {
                defaultValue: true,
                type: DataTypes.BOOLEAN,
            },
            city: {
                type: DataTypes.STRING,
            },
            country: {
                type: DataTypes.STRING,
            },
            verified: {
                type: DataTypes.BOOLEAN,
            },
            agent: {
                allowNull: true,
                type: DataTypes.UUID,
            },
            agentCodefk: {
                allowNull: true,
                type: DataTypes.STRING,
                references: {
                    model: "zold_admins", // table name
                    key: "agentCode", // 👈 foreign key reference
                },
            },
            status: {
                type: DataTypes.STRING,
            },
            lastInteractionDate: {
                allowNull: false,
                type: DataTypes.DATE,
                defaultValue: new Date(),
            },
            customerId: {
                allowNull: true,
                type: DataTypes.STRING,
            },
            profilePhoto: {
                allowNull: true,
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
                { unique: true, fields: ["email"] },
            ],
        }
    ) as AssociateableModel<IUser>

    //@ts-ignore
    User.paginate = makePaginate(User)

    return User
}
