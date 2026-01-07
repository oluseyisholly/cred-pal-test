/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"
import { ICounterparty } from "../../../types"



interface CounterpartyInstance
  extends Model<ICounterparty>,
    ICounterparty {}

export default function Counterparty(sequelize: Sequelize) {
  const Counterparty = sequelize.define<
    CounterpartyInstance,
    ICounterparty
  >(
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

       counterPartyId: {
        allowNull: false,
        type: DataTypes.STRING,
      },

      name: {
        allowNull: false,
        type: DataTypes.STRING,
      },

      accountId: {
        allowNull: false,
        type: DataTypes.STRING,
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
      },

      state: {
        allowNull: false,
        type: DataTypes.STRING,
      },

      createdAt: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },

      updatedAt: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },

      deletedAt: {
        type: DataTypes.DATE,
      },
    },
    {
      paranoid: true,
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ["profileType"] },
        { fields: ["state"] },
      ],
    }
  )

  //@ts-ignore
  Counterparty.paginate = makePaginate(Counterparty)
  return Counterparty
}
