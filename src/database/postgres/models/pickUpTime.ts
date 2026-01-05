/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { AssociateableModel, IPickUpTime } from "../../../types"
import { makePaginate } from "sequelize-cursor-pagination"

interface IPickUpTimeInstance extends Model<IPickUpTime>, IPickUpTime {}

export default function PickUpTime(sequelize: Sequelize) {
    const PickUpTime = sequelize.define<IPickUpTimeInstance, IPickUpTime>(
        "zold_pickup_times",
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
            pickupDateId: {
                allowNull: false,
                type: DataTypes.UUID,
                references: { model: "zold_pickup_dates", key: "id" },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },
            time: {
                allowNull: false,
                type: DataTypes.STRING, // e.g. "09:00" or "14:30"
            },

            latestTime: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            isAvailable: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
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
            indexes: [{ fields: ["pickupDateId"] }],
        }
    ) as AssociateableModel<IPickUpTime>

    PickUpTime.associate = models => {
        PickUpTime.belongsTo(models.PickUpDate, {
            foreignKey: "pickupDateId",
            as: "date",
        })
    }

    PickUpTime.paginate = makePaginate(PickUpTime)

    return PickUpTime
}
