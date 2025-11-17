/** @format */

import axios from "axios"

class Postmark {
    private http = axios.create({
        baseURL: process.env.POSTMARK_URL,
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-Postmark-Server-Token": process.env.POSTMARK_TOKEN,
        },
    })

    async send(email: string, tag: string, subject: string, body: string) {
        const data = {
            Tag: tag,
            To: email,
            HtmlBody: body,
            Subject: subject,
            TrackOpens: true,
            TrackLinks: "HtmlOnly",
            MessageStream: "outbound",
            From: `PRISMA ${process.env.POSTMARK_FROM_EMAIL}`,
        }
        const resData = await this.http.post("/email", data).catch(e => console.log(e))
        return resData
    }

    async sendBulk(emails: string[], tag: string, subject: string, body: string) {
        const data = emails.map(email => ({
            Tag: tag,
            To: email,
            HtmlBody: body,
            Subject: subject,
            TrackOpens: true,
            TrackLinks: "HtmlOnly",
            MessageStream: "outbound",
            From: `PRISMA ${process.env.POSTMARK_FROM_EMAIL}`,
        }))
        const resData = await this.http.post("/email/batch", data).catch(e => console.log(e))
        return resData
    }
}

export default Postmark
