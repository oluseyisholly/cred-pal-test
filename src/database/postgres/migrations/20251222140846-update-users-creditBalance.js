/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("zold_users", "creditBalance", {
            type: Sequelize.DECIMAL(12, 2),
            allowNull: false,
            defaultValue: 0,
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn("zold_users", "creditBalance")
    },
}
