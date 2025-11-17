/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { INotification } from "../../../types"

interface NotificationInstance extends Model<INotification>, INotification {}

export default function Notification(sequelize: Sequelize) {
    const Notification = sequelize.define<NotificationInstance, INotification>(
        "zold_notifications",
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
            message: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            investor: {
                type: DataTypes.UUID,
            },
            read: {
                allowNull: false,
                type: DataTypes.BOOLEAN,
            },
            action: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            actionId: {
                allowNull: false,
                type: DataTypes.UUID,
            },
            actionTye: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            admin: {
                allowNull: false,
                type: DataTypes.UUID,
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
                {
                    unique: true,
                    fields: [
                        "id",
                        "investor",
                        "actionId",
                        "actionType",
                        "admin",
                    ],
                },
            ],
        }
    )

    //@ts-ignore
    Notification.paginate = makePaginate(Notification)
    return Notification
}
