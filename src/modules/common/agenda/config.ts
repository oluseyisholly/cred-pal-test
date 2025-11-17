/** @format */

import { Agenda } from "@hokify/agenda"
import { configs } from "../utils/config"
import { processAudit } from "./jobs/audit"
import { composeAdmins } from "./jobs/admins"

const agenda = new Agenda({
    name: "Misau",
    defaultConcurrency: 10,
    db: { address: configs.MONGO_DB_URL, collection: "jobs" },
})

agenda
    .on("ready", () => console.log("Agenda started!"))
    .on("error", (err: Error) =>
        console.log("Agenda connection error!", err?.message)
    )

const definitions = [processAudit, composeAdmins] as any[]

definitions.forEach((definition: any) => definition(agenda))
;(async () => {
    await agenda.start()
})()

export default agenda
