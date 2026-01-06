/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("zold_pickup_times", "districtId", {
            type: Sequelize.UUID,
            allowNull: true,
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn(
            "zold_pickup_times",
            "districtId"
        )
    },
}
