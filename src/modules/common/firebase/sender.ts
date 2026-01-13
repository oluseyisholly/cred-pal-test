/** @format */

import admin from "."

type Props = {
    token: string;
    tokens: string[]
}

class PushNotification {
    private token = ""
    private tokens = [""]

    constructor({ token, tokens  }: Partial<Props>) {
        if (token) this.token = token;
        if (tokens) this.tokens = tokens;
    }

    public async sendToDevice(
        title: string,
        message: string,
        data?: Record<string, string>
    ) {
        if (!this.token) return;
        const values = {
            token: this.token,
            notification: {
                title,
                body: message,
            },
            data, // optional custom payload
        }

        return await admin.messaging().send(values).catch((error) => {
            console.log(error)
            return null
        })
    }

    public async sendToMultipleDevices(title: string, message: string) {
        if (!this.tokens) return;
        const values = {
            tokens: this.tokens,
            notification: { title, body: message },
        }

        return await admin.messaging().sendEachForMulticast(values)
    }
}

export default PushNotification
