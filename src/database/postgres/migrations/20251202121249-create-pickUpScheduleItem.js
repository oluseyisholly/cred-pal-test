/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("zold_pickup_schedule_items", {
            id: {
                type: Sequelize.UUID,
                primaryKey: true,
                unique: true,
                defaultValue: Sequelize.UUIDV4,
            },

            scheduleId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: "zold_pickup_schedules",
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },

            item: {
                type: Sequelize.ENUM(
                    "pet",
                    "can",
                    "bottle" // Replace with your BottleTypes values
                ),
                allowNull: false,
            },

            quantity: {
                type: Sequelize.INTEGER,
                allowNull: false,
                validate: {
                    min: 1,
                },
            },

            creditPerItem: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
                validate: {
                    min: 0,
                },
            },

            description: {
                type: Sequelize.STRING,
                allowNull: true,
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
                allowNull: true,
            },
        })

        // Add index
        await queryInterface.addIndex("zold_pickup_schedule_items", {
            unique: true,
            fields: ["id", "scheduleId"],
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_pickup_schedule_items")
    },
}
