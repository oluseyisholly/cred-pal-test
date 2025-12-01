/** @format */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "zold_roles",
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
                    type: Sequelize.STRING,
                    allowNull: false,
                },
                description: {
                    type: Sequelize.STRING,
                    allowNull: false,
                },
                permission: {
                    type: Sequelize.JSONB,
                    allowNull: false,
                },
                adminId: {
                    defaultValue: null,
                    type: Sequelize.UUID,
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
                indexes: [{ unique: true, fields: ["id", "name"] }],
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_roles")
    },
}
