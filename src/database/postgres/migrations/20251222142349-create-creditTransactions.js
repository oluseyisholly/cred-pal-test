/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable("zold_credit_transactions", {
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

            pickUpId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: "zold_pickup_schedules",
                    key: "id",
                },
                onUpdate: "NO ACTION",
                onDelete: "CASCADE",
            },

            /**
             * earned | bank_transfer | voucher | donation
             */
            type: {
                type: Sequelize.ENUM(
                    "earned",
                    "bank_transfer",
                    "voucher",
                    "donation"
                ),
                allowNull: false,
            },

            /**
             * pending | completed | reversed
             */
            status: {
                type: Sequelize.ENUM("pending", "completed", "reversed"),
                allowNull: false,
                defaultValue: "completed",
            },

            /**
             * Amount of credit added
             */
            amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false,
            },

            /**
             * Optional human-readable reason
             */
            reason: {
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
        })

        // Indexes
        await queryInterface.addIndex("zold_credit_transactions", {
            fields: ["userId"],
        })

        await queryInterface.addIndex("zold_credit_transactions", {
            fields: ["type"],
        })

        await queryInterface.addIndex("zold_credit_transactions", {
            fields: ["status"],
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_credit_transactions")

        // Drop enums explicitly (Postgres safety)
        await queryInterface.sequelize.query(
            'DROP TYPE IF EXISTS "enum_zold_credit_transactions_type";'
        )
        await queryInterface.sequelize.query(
            'DROP TYPE IF EXISTS "enum_zold_credit_transactions_status";'
        )
    },
}
