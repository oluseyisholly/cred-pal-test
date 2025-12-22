/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"
import { AssociateableModel, IPickUpAddress } from "../../../types"

interface IPickUpAddressInstance
    extends Model<IPickUpAddress>,
        IPickUpAddress {}

export default function Address(sequelize: Sequelize) {
    const PickUpAddress = sequelize.define<IPickUpAddressInstance, IPickUpAddress>(
        "zold_pickup_addresses",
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

            userId: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: "zold_users",
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },

            latitude: {
                type: DataTypes.DECIMAL(10, 7),
                allowNull: false,
                validate: {
                    min: -90,
                    max: 90,
                },
            },

            longitude: {
                type: DataTypes.DECIMAL(10, 7),
                allowNull: false,
                validate: {
                    min: -180,
                    max: 180,
                },
            },

            addressLine: {
                type: DataTypes.STRING,
                allowNull: false,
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
            indexes: [{ fields: ["latitude", "longitude"] }],
        }
    ) as AssociateableModel<IPickUpAddress>

    PickUpAddress.paginate = makePaginate(PickUpAddress)

    PickUpAddress.associate = models => {
        /**
         * You can later link this to:
         * - User
         * - Investor
         * - PickUpSchedule
         * - Warehouse
         *
         * Example:
         * Address.hasMany(models.PickUpSchedule, { foreignKey: "addressId" })
         */
    }

    return PickUpAddress
}
