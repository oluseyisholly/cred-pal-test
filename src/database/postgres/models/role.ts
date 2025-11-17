/** @format */

import { Model, DataTypes, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { AssociateableModel, IRole } from "../../../types"

interface RoleInstance extends Model<IRole>, IRole {}

export default function Role(sequelize: Sequelize): AssociateableModel<IRole> {
    const Roles = sequelize.define<RoleInstance, IRole>(
        "zold_roles",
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
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            description: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            permission: {
                type: DataTypes.JSONB,
                allowNull: false,
            },
            adminId: {
                defaultValue: null,
                type: DataTypes.UUID,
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
            indexes: [{ unique: true, fields: ["id", "name"] }],
        }
    ) as AssociateableModel<IRole>

    //@ts-ignore
    Roles.paginate = makePaginate(Roles)

    Roles.associate = models => {
        Roles.hasMany(models.Admin, {
            foreignKey: "roleId",
            as: "admins",
        })        
    }
    return Roles
}
