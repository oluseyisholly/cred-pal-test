/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"
import { AssociateableModel, ICounterparty } from "../../../types"

interface CounterpartyInstance extends Model<ICounterparty>, ICounterparty {}

export default function Counterparty(sequelize: Sequelize) {
    const Counterparty = sequelize.define<CounterpartyInstance, ICounterparty>(
        "zold_counterparties",
        {
            id: {
                primaryKey: true,
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                validate: {
                    isUUID: 4,
                },
            },

            userId: {
                allowNull: false,
                type: DataTypes.UUID,
                references: { model: "zold_users", key: "id" },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
                field: "userId",
            },

            counterPartyId: {
                allowNull: false,
                type: DataTypes.STRING,
                field: "counterPartyId",
            },

            name: {
                allowNull: false,
                type: DataTypes.STRING,
            },

            accountId: {
                allowNull: false,
                type: DataTypes.STRING,
                field: "accountId",
            },

            accountNo: {
                allowNull: false,
                type: DataTypes.STRING,
                field: "accountNo",
            },

            iban: {
                allowNull: false,
                type: DataTypes.STRING,
            },

            bic: {
                allowNull: false,
                type: DataTypes.STRING,
            },

            profileType: {
                allowNull: false,
                type: DataTypes.STRING,
                field: "profileType",
            },
            currency: {
                allowNull: false,
                type: DataTypes.STRING,
            },

            bankCountry: {
                allowNull: false,
                type: DataTypes.STRING,
                field: "bankCountry",
            },

            accountType: {
                allowNull: false,
                type: DataTypes.STRING,
                field: "accountType",
            },

            createdAt: {
                allowNull: false,
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                field: "createdAt",
            },

            meta: {
                type: DataTypes.JSONB,
            },

            updatedAt: {
                allowNull: false,
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                field: "updatedAt",
            },

            deletedAt: {
                type: DataTypes.DATE,
            },
        },
        {
            paranoid: true,
            timestamps: true,
        }
    ) as AssociateableModel<ICounterparty>

    //@ts-ignore
    Counterparty.paginate = makePaginate(Counterparty)
    return Counterparty
}
