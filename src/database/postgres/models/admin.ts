/** @format */

import { DataTypes, Model, Sequelize } from "sequelize"
import { makePaginate } from "sequelize-cursor-pagination"

import { IAdmin } from "../../../types"

interface AdminInstance extends Model<IAdmin>, IAdmin {}

export default function Admin(sequelize: Sequelize) {
    const Admin = sequelize.define<AdminInstance, IAdmin>(
        "zold_admins",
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
            firstName: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            lastName: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            email: {
                allowNull: false,
                unique: true,
                type: DataTypes.STRING,
            },
            agentCode: {
                allowNull: true,
                unique: true,
                type: DataTypes.STRING,
            },
            phoneNumber: {
                type: DataTypes.STRING,
            },
            gender: {
                type: DataTypes.STRING,
                defaultValue: "male",
            },
            type: {
                type: DataTypes.ENUM('admin', 'agent'),
                defaultValue: 'admin',
                allowNull: false,
            },
            password: {
                allowNull: false,
                type: DataTypes.STRING,
            },
            isActive: {
                defaultValue: true,
                type: DataTypes.BOOLEAN,
            },
            roleId: {
                allowNull: false,
                type: DataTypes.UUID,
                references: { model: "zold_roles", key: "id" },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },
            meta: {
                type: DataTypes.JSON,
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
            indexes: [{ unique: true, fields: ["id", "email"] }],
        }
    )

    //@ts-ignore
    Admin.paginate = makePaginate(Admin)

    //@ts-ignore
    Admin.associate = models => {       
        Admin.hasMany(models.AuditTrail, {
            foreignKey: "adminId",
            as: "auditTrail",
        })       
    }
    return Admin
}
