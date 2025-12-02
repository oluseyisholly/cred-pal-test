/** @format */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "zold_pickup_times",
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

                pickupDateId: {
                    allowNull: false,
                    type: Sequelize.UUID,
                    references: {
                        model: "zold_pickup_dates",
                        key: "id",
                    },
                    onUpdate: "NO ACTION",
                    onDelete: "CASCADE",
                },

                time: {
                    allowNull: false,
                    type: Sequelize.STRING, // "09:00"
                },

                isAvailable: {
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
                indexes: [{ fields: ["pickupDateId"] }],
            }
        )

        // Index for faster lookups
        await queryInterface.addIndex("zold_pickup_times", ["pickupDateId"])

        // UNIQUE constraint to prevent duplicate times per date
        await queryInterface.addIndex(
            "zold_pickup_times",
            ["pickupDateId", "time"],
            {
                unique: true,
                name: "unique_time_per_date",
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_pickup_times")
    },
}
