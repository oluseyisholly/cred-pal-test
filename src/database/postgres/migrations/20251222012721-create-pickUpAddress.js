/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("zold_pickup_addresses", {
            id: {
                type: Sequelize.UUID,
                primaryKey: true,
                unique: true,
                defaultValue: Sequelize.UUIDV4,
            },

            userId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: "zold_users",
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },

            latitude: {
                type: Sequelize.DECIMAL(10, 7),
                allowNull: false,
            },

            longitude: {
                type: Sequelize.DECIMAL(10, 7),
                allowNull: false,
            },

            addressLine: {
                type: Sequelize.STRING,
                allowNull: false,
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

        // Add index for geo lookups
        await queryInterface.addIndex("zold_pickup_addresses", {
            fields: ["latitude", "longitude"],
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_pickup_addresses")
    },
}
