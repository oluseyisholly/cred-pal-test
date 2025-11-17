/** @format */

import { Agenda } from "@hokify/agenda"
import { queueDefinition } from "../constant"
import AdminService from "../../../v1/admins/service"
import axios from "axios"
import { configs } from "../../utils/config"
import { sendNotification } from "../../utils/notification"

export const composeAdmins = async (agenda: Agenda) => {
    agenda.define(queueDefinition.INITIALIZE_MESSAGES, async (job, done) => {
        const data = job.attrs.data
        const { message, subject, validate = false, adminIds } = data
        const admins = await new AdminService({})
            .getAdminByNotification(adminIds, validate)
            .catch(e => {
                job.fail(new Error(e))
                job.repeatAt("in 2 seconds")
            })

        await agenda.schedule("in 1 second", queueDefinition.SEND_TO_ADMINS, {
            admins,
            message,
            subject,
        })

        await axios.get(configs.NOTIFICATION_SERVICE_URL)
        await job.remove();
        done()
    })

    // Handle SEND_NOTIFICATION queue
    agenda.define(queueDefinition.SEND_NOTIFICATION, async (job, done) => {
        const data = job.attrs.data
        await sendNotification(data).catch(e => {
            job.fail(new Error(e))
            job.repeatAt("in 2 seconds")
        })
        await job.remove()
        done()
    })
}
