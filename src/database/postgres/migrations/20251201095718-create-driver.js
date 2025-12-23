/** @format */

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable(
            "zold_drivers",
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
                firstName: {
                    allowNull: true,
                    type: Sequelize.STRING,
                },
                lastName: {
                    allowNull: true,
                    type: Sequelize.STRING,
                },
                email: {
                    allowNull: false,
                    unique: true,
                    type: Sequelize.STRING,
                },
                phoneNumber: {
                    allowNull: false,
                    unique: true,
                    type: Sequelize.STRING,
                },
                countryCode: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },
                password: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },
                driverId: {
                    allowNull: false,
                    type: Sequelize.STRING,
                },
                isActive: {
                    defaultValue: true,
                    type: Sequelize.BOOLEAN,
                },
                verified: {
                    type: Sequelize.BOOLEAN,
                },
                lastLoginDate: {
                    allowNull: true,
                    type: Sequelize.DATE,
                },
                profilePhoto: {
                    allowNull: true,
                    type: Sequelize.STRING,
                },
                defaultAddress: {
                    type: Sequelize.STRING,
                },
                meta: {
                    type: Sequelize.JSONB,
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
                indexes: [{ unique: true, fields: ["email", "driverId"] }],
            }
        )
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable("zold_drivers")
    },
}
