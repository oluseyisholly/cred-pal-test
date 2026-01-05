/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"
import { AssociateableModel, ICreditTransaction } from "../../../types"

interface ICreditTransactionInstance
    extends Model<ICreditTransaction>,
        ICreditTransaction {}

export default function CreditTransaction(sequelize: Sequelize) {
    const CreditTransaction = sequelize.define<
        ICreditTransactionInstance,
        ICreditTransaction
    >(
        "zold_credit_transactions",
        {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                unique: true,
                defaultValue: DataTypes.UUIDV4,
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

            pickUpId: {
                type: DataTypes.UUID,
                allowNull: true,
                references: {
                    model: "zold_pickup_schedules",
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },

            /**
             * CREDIT → adds to balance
             * DEBIT  → subtracts from balance
             */
            type: {
                type: DataTypes.ENUM(
                    "earned",
                    "bank_transfer",
                    "voucher",
                    "donation",
                    "credit",
                    "debit"
                ),
                allowNull: false,
            },

            /**
             * pending | completed | reversed
             */
            status: {
                type: DataTypes.ENUM(
                    "pending",
                    "completed",
                    "reversed",
                    "success"
                ),
                allowNull: false,
                defaultValue: "completed",
            },

            /**
             * Amount of credit added or removed
             */
            amount: {
                type: DataTypes.DECIMAL(10, 2),
                allowNull: false,
                validate: {
                    min: 0,
                },
            },

            documentUrl: {
                type: DataTypes.TEXT,
                allowNull: true,
            },

            /**
             * Why this transaction happened
             * e.g pickup_reward, admin_adjustment
             */
            details: {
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
        },
        {
            indexes: [
                { fields: ["userId"] },
                { fields: ["type"] },
                { fields: ["status"] },
                { fields: ["referenceId"] },
            ],
        }
    ) as AssociateableModel<ICreditTransaction>

    CreditTransaction.paginate = makePaginate(CreditTransaction)

    CreditTransaction.associate = models => {
        CreditTransaction.belongsTo(models.User, {
            foreignKey: "userId",
            as: "user",
        })
    }

    return CreditTransaction
}
