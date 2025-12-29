/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface) {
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
    },

    async down() {
        // ❌ Postgres does NOT support removing enum values safely
        // Leave empty on purpose
    },
}
