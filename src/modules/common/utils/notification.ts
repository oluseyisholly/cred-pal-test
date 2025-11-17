/** @format */

import axios from "axios"
import Twilio from "../thirdParty/sms/twilio"
import { configs } from "./config"
// import { NotificationProps } from "../../../types"

export const sendNotification = async ({
    email,
    emailBody,
    emailType,
    emailSubject,
    notificationType = "email",
    message,
    phoneNumber,
}: // }: NotificationProps) => {
any) => {
    if (notificationType === "email") {
        await axios
            .post(`${configs.NOTIFICATION_SERVICE_URL}/email`, {
                email,
                type: emailType,
                text: emailBody,
                subject: emailSubject,
            })
            .catch(() => null)
    } else {
        Twilio.sendSms(phoneNumber as string, message as string).catch(
            () => null
        )
    }
}
