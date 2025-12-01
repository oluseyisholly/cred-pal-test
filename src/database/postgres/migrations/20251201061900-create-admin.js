/** @format */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "zold_admins",
            {
                id: {
                    unique: true,
                    primaryKey: true,
                    type: Sequelize.UUID,
                    defaultValue: Sequelize.UUIDV4,
                    validate: {
                        isUUID: {
                            args: 4,
                            msg: "id must be uuid",
                        },
                    },
                },
                name: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },
                email: {
                    allowNull: false,
                    unique: true,
                    type: Sequelize.STRING,
                },
                phoneNumber: {
                    type: Sequelize.STRING,
                },
                gender: {
                    type: Sequelize.STRING,
                    defaultValue: "male",
                },
                password: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },
                isActive: {
                    defaultValue: true,
                    type: Sequelize.BOOLEAN,
                },
                roleId: {
                    allowNull: false,
                    type: Sequelize.UUID,
                    references: { model: "zold_roles", key: "id" },
                    onUpdate: "NO ACTION",
                    onDelete: "CASCADE",
                },
                meta: {
                    type: Sequelize.JSON,
                },
                createdAt: {
                    allowNull: false,
                    type: Sequelize.DATE,
                },
                updatedAt: {
                    allowNull: false,
                    type: Sequelize.DATE,
                },
                deletedAt: {
                    type: Sequelize.DATE,
                },
            },
            {
                paranoid: true,
                updatedAt: true,
                deletedAt: true,
                indexes: [{ unique: true, fields: ["id", "email"] }],
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_admins")
    },
}
