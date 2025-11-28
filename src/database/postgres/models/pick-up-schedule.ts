/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, IPickUpSchedule } from "../../../types"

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
            pickUpDate: {
                allowNull: false,
                type: DataTypes.DATE,
            },
            pickUpTime: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            address: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            status: {
                allowNull: false,
                type: DataTypes.ENUM("pending", "completed", "canceled"),
                defaultValue: "pending",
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

    PickUpSchedule.paginate = makePaginate(PickUpSchedule)

    // PickUpSchedule.associate = models => {
    //     PickUpSchedule.belongsTo(models.Investor, {
    //         foreignKey: "userId",
    //         as: "user",
    //     })

    //     PickUpSchedule.hasMany(models.PickUpScheduleItem, {
    //         foreignKey: "scheduleId",
    //         as: "items",
    //     })
    // }

    return PickUpSchedule
}
