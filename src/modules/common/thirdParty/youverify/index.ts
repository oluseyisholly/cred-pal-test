/** @format */

import axios from "axios"
import { configs } from "../../utils/config"

const { YOUVERIFY_API_KEY, YOUVERIFY_BASEURL } = configs

class YouVerifyService {
    private static http() {
        return axios.create({
            baseURL: `${YOUVERIFY_BASEURL}`,
            headers: {
                token: YOUVERIFY_API_KEY,
            },
        })
    }

    static async verifyBvn(payload: {
        bvn: string
        firstName: string
        lastName: string
        dateOfBirth: string
    }) {
        try {
            const { data } = await this.http().post("/v2/api/identity/ng/bvn", {
                id: payload.bvn,
                firstName: payload.firstName,
                lastName: payload.lastName,
                dateOfBirth: payload.dateOfBirth,
                isSubjectConsent: true,
            })

            return data
        } catch (error) {
            throw error
        }
    }

    static async verifyNin(nin: string) {
        try {
            const { data } = await this.http().post("/v2/api/identity/ng/nin", {
                id: nin,
                isSubjectConsent: true,
            })

            return data
        } catch (error) {
            throw error
        }
    }
}

export default YouVerifyService
