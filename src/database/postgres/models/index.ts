/** @format */

import { Sequelize } from "sequelize"

import dbconfig from "../config/config"

import Role from "./role"
import Admin from "./admin"
import AuditTrail from "./autdit-trail"
import Transaction from "./transaction"
import User from "./user"
import KYC from "./kyc"
import Wallet from "./wallet"
import Notification from "./notification"
import Settlement from "./settlement"
import PickUpScheduleItem from "./pick-up-schedule-item"
import PickUpSchedule from "./pick-up-schedule"
import pickUpDate from "./pickUpDate"
import pickUpTime from "./pickUpTime"
import Driver from "./driver"
import Address from "./pickUpAddress"
import CreditTransaction from "./credit-transactions"
import Counterparty from "./counterparty"
import District from "./district"

const { NODE_ENV = "development" } = process.env

export const config = (dbconfig as any)[NODE_ENV]

let sequelize: Sequelize
if (config.use_env_variable) {
    sequelize = new Sequelize(
        (process.env as any)[config.use_env_variable],
        config
    )
} else {
    sequelize = new Sequelize(
        config.database,
        config.username,
        config.password,
        config
    )
}

const db = {
    sequelize,
    Sequelize,
    Kyc: KYC(sequelize),
    Role: Role(sequelize),
    Notification: Notification(sequelize),
    Settlement: Settlement(sequelize),
    Admin: Admin(sequelize),
    Wallet: Wallet(sequelize),
    User: User(sequelize),
    Driver: Driver(sequelize),
    District: District(sequelize),
    AuditTrail: AuditTrail(sequelize),
    Transaction: Transaction(sequelize),
    PickUpScheduleItem: PickUpScheduleItem(sequelize),
    PickUpSchedule: PickUpSchedule(sequelize),
    PickUpDate: pickUpDate(sequelize),
    PickUpTime: pickUpTime(sequelize),
    PickUpAddress: Address(sequelize),
    CreditTransaction: CreditTransaction(sequelize),
    Counterparty: Counterparty(sequelize),
}

Object.values(db).forEach(model => {
    if ("associate" in model && typeof model.associate === "function") {
        model.associate(db as any)
    }
})

export default db
