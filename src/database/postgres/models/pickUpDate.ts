/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { AssociateableModel, IPickUpDate } from "../../../types"
import { makePaginate } from "sequelize-cursor-pagination"

interface IPickupDateInstance extends Model<IPickUpDate>, IPickUpDate {}

export default function PickupDate(sequelize: Sequelize) {
    const PickupDate = sequelize.define<IPickupDateInstance, IPickUpDate>(
        "zold_pickup_dates",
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
            date: {
                allowNull: false,
                type: DataTypes.DATEONLY,
            },
            isActive: {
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
            indexes: [{ fields: ["date"] }],
        }
    ) as AssociateableModel<IPickUpDate>

    PickupDate.associate = models => {
        PickupDate.hasMany(models.PickUpTime, {
            foreignKey: "pickupDateId",
            as: "pickUpTimes",
        })
    }

    PickupDate.paginate = makePaginate(PickupDate)

    return PickupDate
}
