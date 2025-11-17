/** @format */

import axios from "axios"
import { configs } from "../../utils/config"
import { IUser } from "../../../../types"

class Alat {
    private http = axios.create({
        baseURL: configs.ALAT_URL,
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "Ocp-Apim-Subscription-Key": "f4c970b5689a47e08f52dfe9559785e6", // Replace with your actual subscription key
        },
    })

    constructor() {}

    public async createWallet(user: IUser, bvn: string) {
        const body = {
            businessId: configs.ALAT_BUSINESS_ID,
            staticWalletType: 1,
            bvn,
            email: user.email, // optional
        }
        console.log(body, "CREATE STATIC WALLET PAYLOAD")

        const { data } = await this.http
            .post(`/alatpay-wallet/api/v1/staticaccount`, body)
            .catch(e => {
                console.log(e?.response)
                throw e
            })

        console.log(data, "CREATE STATIC WALLET DATA")
        return data
    }

    public async validateWallet(alatWalledId: string, otp: string) {
        const body = {
            staticWalletId: alatWalledId,
            businessId: configs.ALAT_BUSINESS_ID,
            otp,
        }
        console.log(body, "VALIDATE AND CREATE PAYLOAD")
        const { data } = await this.http
            .post(
                `/alatpay-wallet/api/v1/staticaccount/validateAndCreate`,
                body
            )
            .catch(e => {
                console.log(e?.response, "VALIDATE AND CREATE ERROR")
                throw e
            })

        console.log(data, "VALIDATE AND CREATE RESPPONSE")
        return data
    }

    public async getWallet() {}
}

export default Alat
