/** @format */

import { DataTypes, Model, Sequelize } from "sequelize"
import { AssociateableModel, ITransaction } from "../../../types"
import { makePaginate } from "sequelize-cursor-pagination"

interface ITransactionInstance extends Model<ITransaction>, ITransaction {}

export default function Transaction(
    sequelize: Sequelize
): AssociateableModel<ITransaction> {
    const Transaction = sequelize.define<ITransactionInstance, ITransaction>(
        "zold_transactions",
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
            trxId: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            investorId: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: "zold_investors", // Name of the referenced table
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },
            subDistrictId: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: "zold_subDistricts", // Name of the referenced table
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },
            plotId: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                model: "zold_plotts", // Name of the referenced table
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },
            amount: {
                type: DataTypes.FLOAT,
                allowNull: false,
            },
            trxStatus: {
                type: DataTypes.STRING,
                defaultValue: "pending",
            },
            paymentStatus: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            paymentMethod: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            hasFullyPaid: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            },
            type: {
                type: DataTypes.STRING,
            },
            meta: {
                type: DataTypes.JSONB,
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
            },
        },
        {
            timestamps: true,
            paranoid: true,
            indexes: [{ unique: true, fields: ["id", "trxId"] }],
        }
    ) as AssociateableModel<ITransaction>

    Transaction.paginate = makePaginate(Transaction)

    Transaction.associate = (models) => {
        
    }
    return Transaction
}
