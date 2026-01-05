/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // STATUS: add "success"
        await queryInterface.sequelize.query(`
            ALTER TYPE "enum_zold_credit_transactions_status"
            ADD VALUE IF NOT EXISTS 'success';
        `)

        // TYPE: add "credit"
        await queryInterface.sequelize.query(`
            ALTER TYPE "enum_zold_credit_transactions_type"
            ADD VALUE IF NOT EXISTS 'credit';
        `)

        // TYPE: add "debit"
        await queryInterface.sequelize.query(`
            ALTER TYPE "enum_zold_credit_transactions_type"
            ADD VALUE IF NOT EXISTS 'debit';
        `)

        // ✅ ADD documentUrl column
        await queryInterface.addColumn(
            "zold_credit_transactions",
            "documentUrl",
            {
                type: Sequelize.TEXT,
                allowNull: true,
            }
        )

        // ✅ RENAME reason column to details
        await queryInterface.renameColumn(
            "zold_credit_transactions",
            "reason",
            "details"
        )
    },

    async down(queryInterface, Sequelize) {
        // Revert rename
        await queryInterface.renameColumn(
            "zold_credit_transactions",
            "details",
            "reason"
        )

        // Remove documentUrl column
        await queryInterface.removeColumn(
            "zold_credit_transactions",
            "documentUrl"
        )

        // ❌ Enum values cannot be safely removed in Postgres
    },
}
