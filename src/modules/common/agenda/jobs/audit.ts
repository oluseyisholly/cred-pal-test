import { Agenda } from "@hokify/agenda"
import { queueDefinition } from "../constant"
import AuditTrailService from "../../../v1/audit-trails/service"

export const processAudit = async (agenda: Agenda) => {
    agenda.define(queueDefinition.AUDIT_TRAIL, async (job, done) => {
        const data = job.attrs.data
        await new AuditTrailService({}).create(data).catch(e => {
            job.fail(new Error(e))
            job.repeatAt("in 2 seconds")
        })
        await job.remove()
        done()
    })
}