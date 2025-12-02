/** @format */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "zold_pickup_dates",
            {
                id: {
                    unique: true,
                    primaryKey: true,
                    type: Sequelize.UUID,
                    defaultValue: Sequelize.UUIDV4,
                    validate: {
                        isUUID: {
                            args: 4,
                            msg: "id must be a valid UUID",
                        },
                    },
                },

                date: {
                    allowNull: false,
                    type: Sequelize.DATEONLY,
                },

                isActive: {
                    type: Sequelize.BOOLEAN,
                    defaultValue: true,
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
                    allowNull: true,
                    type: Sequelize.DATE,
                },
            },
            {
                paranoid: true,
                updatedAt: true,
                deletedAt: true,
                indexes: [{ fields: ["date"] }],
            }
        )

        // Add index (Sequelize migration does not automatically handle inside the options object)
        await queryInterface.addIndex("zold_pickup_dates", ["date"])
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_pickup_dates")
    },
}
