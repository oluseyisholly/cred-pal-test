/** @format */

module.exports = {
    async up(queryInterface, Sequelize) {
        // Remove old unique constraint if it exists
        await queryInterface.removeIndex(
            "zold_pickup_times",
            "unique_time_per_date"
        )

        // Add new composite UNIQUE index
        await queryInterface.addIndex(
            "zold_pickup_times",
            ["districtId", "pickupDateId", "time"],
            {
                unique: true,
                name: "unique_time_per_district_and_date",
            }
        )
    },

    async down(queryInterface, Sequelize) {
        // Remove new constraint
        await queryInterface.removeIndex(
            "zold_pickup_times",
            "unique_time_per_district_and_date"
        )

        // Restore old constraint (rollback safety)
        await queryInterface.addIndex(
            "zold_pickup_times",
            ["pickupDateId", "time"],
            {
                unique: true,
                name: "unique_time_per_date",
            }
        )
    },
}
