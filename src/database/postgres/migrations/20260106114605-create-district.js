/** @format */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "zold_districts",
            {
                id: {
                    unique: true,
                    primaryKey: true,
                    type: Sequelize.UUID,
                    defaultValue: Sequelize.UUIDV4,
                    validate: {
                        isUUID: {
                            args: 4,
                            msg: "id must be uuid",
                        },
                    },
                },
                name: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },
                districtNumber: {
                    allowNull: true,
                    type: Sequelize.INTEGER,
                },
                romanNumeral: {
                    allowNull: false,
                    type: Sequelize.STRING,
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
                },
            },
            {
                paranoid: true,
                updatedAt: true,
                deletedAt: true,
                indexes: [{ unique: true, fields: ["email", "DistrictId"] }],
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_districts")
    },
}
