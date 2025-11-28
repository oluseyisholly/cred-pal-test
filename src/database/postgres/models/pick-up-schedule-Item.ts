/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"
import { AssociateableModel, IPickUpScheduleItem } from "../../../types"
import { BottleTypes } from "../../../enums"

interface IPickUpScheduleItemInstance
    extends Model<IPickUpScheduleItem>,
        IPickUpScheduleItem {}

export default function PickUpScheduleItem(sequelize: Sequelize) {
    const PickUpScheduleItem = sequelize.define<
        IPickUpScheduleItemInstance,
        IPickUpScheduleItem
    >(
        "zold_pickup_schedule_items",
        {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                unique: true,
                defaultValue: DataTypes.UUIDV4,
                validate: {
                    isUUID: {
                        args: 4,
                        msg: "id must be a valid uuid",
                    },
                },
            },

            scheduleId: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: "zold_pickup_schedules",
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },

            item: {
                type: DataTypes.ENUM(...Object.values(BottleTypes)),
                allowNull: false,
            },

            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                validate: {
                    min: 1,
                },
            },

            costPerItem: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                validate: {
                    min: 0,
                },
            },

            description: {
                type: DataTypes.STRING,
                allowNull: true,
            },

            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
            },

            updatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
            },

            deletedAt: {
                type: DataTypes.DATE,
                allowNull: true,
            },
        },
        {
            paranoid: true,
            updatedAt: true,
            deletedAt: true,
            indexes: [{ unique: true, fields: ["id", "scheduleId"] }],
        }
    ) as AssociateableModel<IPickUpScheduleItem>

    PickUpScheduleItem.paginate = makePaginate(PickUpScheduleItem)

    // PickUpScheduleItem.associate = models => {
    //     PickUpScheduleItem.belongsTo(models.PickUpSchedule, {
    //         foreignKey: "scheduleId",
    //         as: "schedule",
    //     })
    // }

    return PickUpScheduleItem
}
