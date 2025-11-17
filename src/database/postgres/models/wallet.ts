/** @format */

import { DataTypes, Model, Sequelize } from "sequelize"
import { AssociateableModel, IWallet } from "../../../types"
import { makePaginate } from "sequelize-cursor-pagination"

interface IWalletInstance extends Model<IWallet>, IWallet {}

export default function Wallet(
    sequelize: Sequelize
): AssociateableModel<IWallet> {
    const Wallet = sequelize.define<IWalletInstance, IWallet>(
        "zold_wallets",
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
            balance: {
                type: DataTypes.FLOAT,
                allowNull: false,
                defaultValue: 0.0,
            },
            ledgerBalance: {
                type: DataTypes.FLOAT,
                allowNull: false,
                defaultValue: 0.0,
            },
            user: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            bank: {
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
            indexes: [{ unique: true, fields: ["id", "user"] }],
        }
    ) as AssociateableModel<IWallet>

    Wallet.paginate = makePaginate(Wallet)

    return Wallet
}
