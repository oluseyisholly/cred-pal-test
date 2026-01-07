/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("zold_counterparties", {
            id: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.UUID,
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

            counterPartyId: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            name: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            accountId: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            accountNo: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            iban: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            bic: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            profileType: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            currency: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            bankCountry: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            accountType: {
                allowNull: false,
                type: Sequelize.STRING,
            },

            meta: {
                type: Sequelize.JSONB,
            },

            createdAt: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.fn("NOW"),
            },

            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.fn("NOW"),
            },

            deletedAt: {
                type: Sequelize.DATE,
            },
        })
    },

    async down(queryInterface) {
        await queryInterface.dropTable("zold_counterparties")
    },
}
