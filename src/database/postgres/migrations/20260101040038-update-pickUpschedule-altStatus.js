/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn("zold_pickup_schedules", "altStatus", {
            allowNull: false,
            type: Sequelize.ENUM("1", "2", "3"),
            defaultValue: "1",
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn(
            "zold_pickup_schedules",
            "altStatus"
        )
    },
}
