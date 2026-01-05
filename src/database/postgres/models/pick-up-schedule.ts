/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, IPickUpSchedule } from "../../../types"
import { PickUpProgressStatus, ScheduleStatus } from "../../../enums"

interface IPickUpScheduleInstance
    extends Model<IPickUpSchedule>,
        IPickUpSchedule {}

export default function PickUpSchedule(sequelize: Sequelize) {
    const PickUpSchedule = sequelize.define<
        IPickUpScheduleInstance,
        IPickUpSchedule
    >(
        "zold_pickup_schedules",
        {
            id: {
                unique: true,
                primaryKey: true,
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                validate: {
                    isUUID: { args: 4, msg: "id must be uuid" },
                },
            },
            userId: {
                allowNull: false,
                type: DataTypes.UUID,
                references: { model: "zold_users", key: "id" },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },
            driverId: {
                allowNull: true,
                type: DataTypes.UUID,
                references: { model: "zold_drivers", key: "id" },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },
            pickUpDate: {
                allowNull: false,
                type: DataTypes.DATE,
            },
            pickUpTime: {
                allowNull: false,
                type: DataTypes.STRING,
            },

            latestPickUpTime: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            itemSnap: {
                allowNull: true,
                type: DataTypes.TEXT,
            },
            address: {
                allowNull: false,
                type: DataTypes.STRING,
            },

            description: {
                allowNull: true,
                type: DataTypes.TEXT,
            },

            pickUpCode: {
                allowNull: false,
                type: DataTypes.STRING,
            },

            /** ⬇️ Added latitude & longitude */
            latitude: {
                allowNull: true,
                type: DataTypes.DOUBLE,
                validate: {
                    min: -90,
                    max: 90,
                },
            },
            longitude: {
                allowNull: true,
                type: DataTypes.DOUBLE,
                validate: {
                    min: -180,
                    max: 180,
                },
            },

            status: {
                allowNull: false,
                type: DataTypes.ENUM(...Object.values(ScheduleStatus)),
                defaultValue: "request",
            },

            altStatus: {
                allowNull: false,
                type: DataTypes.ENUM(...Object.values(PickUpProgressStatus)),
                defaultValue: "1",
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
            indexes: [{ unique: true, fields: ["id", "userId", "status"] }],
        }
    ) as AssociateableModel<IPickUpSchedule>

    PickUpSchedule.associate = models => {
        PickUpSchedule.belongsTo(models.User, {
            foreignKey: "userId",
            as: "user",
        })

        PickUpSchedule.belongsTo(models.Driver, {
            foreignKey: "driverId",
            as: "driver",
        })

        PickUpSchedule.hasMany(models.PickUpScheduleItem, {
            foreignKey: "scheduleId",
            as: "pickUpScheduleItems",
        })
    }

    PickUpSchedule.paginate = makePaginate(PickUpSchedule)

    return PickUpSchedule
}
