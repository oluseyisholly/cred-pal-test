/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "zold_pickup_schedules",
            {
                id: {
                    unique: true,
                    primaryKey: true,
                    type: Sequelize.UUID,
                    defaultValue: Sequelize.UUIDV4,
                },

                userId: {
                    allowNull: false,
                    type: Sequelize.UUID,
                    references: { model: "zold_users", key: "id" },
                    onUpdate: "NO ACTION",
                    onDelete: "CASCADE",
                },

                driverId: {
                    allowNull: true,
                    type: Sequelize.UUID,
                    references: { model: "zold_drivers", key: "id" },
                    onUpdate: "NO ACTION",
                    onDelete: "CASCADE",
                },

                pickUpDate: {
                    allowNull: false,
                    type: Sequelize.DATE,
                },

                pickUpTime: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },

                address: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },

                pickUpCode: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },

                latitude: {
                    allowNull: true,
                    type: Sequelize.DOUBLE,
                },

                longitude: {
                    allowNull: true,
                    type: Sequelize.DOUBLE,
                },

                status: {
                    allowNull: false,
                    type: Sequelize.ENUM(
                        "ongoing",
                        "completed",
                        "canceled",
                        "request"
                    ),
                    defaultValue: "request",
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
            }
        )

        // Add index (must be a separate call)
        await queryInterface.addIndex("zold_pickup_schedules", {
            unique: true,
            fields: ["id", "userId", "status"],
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_pickup_schedules")
    },
}
