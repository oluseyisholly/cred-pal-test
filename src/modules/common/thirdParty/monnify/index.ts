/** @format */

import axios from "axios"
import { configs } from "../../utils/config"

const { MONNIFY_API_KEY, MONNIFY_SECRET_KEY, MONNIFY_BASEURL } = configs

class MonnifyService {
    private static tokenHeader = {
        headers: {
            Authorization: `Basic ${Buffer.from(
                `${MONNIFY_API_KEY}:${MONNIFY_SECRET_KEY}`
            ).toString("base64")}`,
        },
    }

    private static bearer = (token: string) => ({
        headers: {
            Authorization: `Bearer ${token}`,
        },
    })

    private static http(auth = false, token?: string) {
        return axios.create({
            baseURL: MONNIFY_BASEURL,
            ...(auth ? this.bearer(token as string) : this.tokenHeader),
            timeout: 90000,
        })
    }

    static async getAccessToken() {
        const { data } = await this.http()
            .post("/v1/auth/login")
            .catch(e => {
                throw e
            })

        return data?.responseBody?.accessToken
    }

    static async verifyBvn(payload: {
        bvn: string
        name: string
        dateOfBirth: string
        mobileNo: string
    }) {
        try {
            const token = await this.getAccessToken()
            const { data } = await this.http(true, token).post(
                "/v1/vas/bvn-details-match",
                payload
            )

            return data
        } catch (error) {
            throw error
        }
    }

    static async verifyNin(nin: string) {
        try {
            const token = await this.getAccessToken()
            const { data } = await this.http(true, token).post(
                "/v1/vas/nin-details",
                { nin }
            )

            return data
        } catch (error) {
            throw error
        }
    }
}

export default MonnifyService
