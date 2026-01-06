/** @format */

import axios from "axios"
import qs from "qs"
import { createClientAssertion } from "./createClientAsserssion"
import { configs } from "../../utils/config"
import { CreateCounterParty } from "./type"

const { REVOLUT_BASEURL, REVOLUT_CLIENT_ID } = configs

class RevolutService {
    private static accessToken: string | null = null
    private static refreshToken: string | null = null
    private static tokenExpiry: number | null = null

    private static http(token?: string) {
        return axios.create({
            baseURL: REVOLUT_BASEURL,
            timeout: 90000,
            headers: token
                ? { Authorization: `Bearer ${token}` }
                : { "Content-Type": "application/x-www-form-urlencoded" },
        })
    }

    /**
     * Exchange authorization code for access + refresh token
     */
    static async getAccessTokenFromCode(code: string) {
        const clientAssertion = createClientAssertion()

        const payload = qs.stringify({
            grant_type: "authorization_code",
            code,
            client_id: REVOLUT_CLIENT_ID,
            client_assertion_type:
                "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
            client_assertion: clientAssertion,
        })

        const { data } = await this.http().post("/oauth/token", payload)

        this.accessToken = data.access_token
        this.refreshToken = data.refresh_token
        this.tokenExpiry = Date.now() + data.expires_in * 1000

        return data.access_token
    }

    /**
     * Refresh expired access token
     */
    static async refreshAccessToken() {
        if (!this.refreshToken) {
            throw new Error("No refresh token available")
        }

        const clientAssertion = createClientAssertion()

        const payload = qs.stringify({
            grant_type: "refresh_token",
            refresh_token: this.refreshToken,
            client_id: REVOLUT_CLIENT_ID,
            client_assertion_type:
                "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
            client_assertion: clientAssertion,
        })

        const { data } = await this.http().post("/oauth/token", payload)

        this.accessToken = data.access_token
        this.refreshToken = data.refresh_token
        this.tokenExpiry = Date.now() + data.expires_in * 1000

        return data.access_token
    }

    /**
     * Get valid token (auto refresh)
     */
    static async getValidAccessToken() {
        if (
            this.accessToken &&
            this.tokenExpiry &&
            Date.now() < this.tokenExpiry - 60_000
        ) {
            return this.accessToken
        }

        return this.refreshAccessToken()
    }

    /**
     * Example: Make authenticated Revolut API call
     */
    static async createCounterParty(request: CreateCounterParty) {
        const token = await this.getValidAccessToken()
        const { data } = await this.http(token).post("/counterparty", request)
        return data
    }
}

export default RevolutService
