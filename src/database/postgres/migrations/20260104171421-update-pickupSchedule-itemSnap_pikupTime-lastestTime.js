/** @format */

"use strict"

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // 1) zold_pickup_schedules.itemSnap
        await queryInterface.addColumn("zold_pickup_schedules", "itemSnap", {
            allowNull: true,
            type: Sequelize.TEXT, // Postgres-friendly for snapshots
        })

        await queryInterface.addColumn(
            "zold_pickup_schedules",
            "latestPickUpTime",
            {
                allowNull: true,
                type: Sequelize.STRING, // Postgres-friendly for snapshots
            }
        )

        // 2) zold_pickup_times.latestTime
        await queryInterface.addColumn("zold_pickup_times", "latestTime", {
            allowNull: true,
            type: Sequelize.STRING, // "09:00"
        })
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn("zold_pickup_schedules", "itemSnap")
        await queryInterface.removeColumn("zold_pickup_times", "latestTime")

        await queryInterface.removeColumn(
            "zold_pickup_schedules",
            "latestPickUpTime"
        )
    },
}
