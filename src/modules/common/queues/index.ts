/** @format */
import PgBoss from "pg-boss"
import { JOB_NAMES } from "./helper"
import { configs } from "../utils/config"
import { cronLists } from "./cron"

const boss = new PgBoss({
    connectionString: `postgresql://${configs.DB_USER}:${configs.DB_PASS}@${configs.DB_HOST}:${configs.DB_PORT}/${configs.DB_NAME}`,
    application_name: "ZOLD",
    ssl: {
        rejectUnauthorized: false, // allows self-signed certs
    },
})

;(async () => {
    await boss.start()
    await boss.createQueue(JOB_NAMES.DUE_PAYMENT)
    cronLists()
    boss.work(JOB_NAMES.DUE_PAYMENT, async job => {
        // await processDuePayment()
    })
    console.log("📦 PG-Boss started")
})()

process.on("SIGINT", async () => {
    await boss.stop()
    console.log("PG-Boss stopped")
    process.exit(0)
})

export default boss
