/** @format */

import axios from "axios"
const jwt = require("jsonwebtoken")
const fs = require("fs")
import { configs } from "../../utils/config"
import { catchError } from "../../utils"
import path from "path"

import {
    CreateCounterParty,
    CreateCounterPartyResponse,
    TransferBody,
} from "./type"

const {
    REVOLUT_BASEURL,
    REVOLUT_CLIENT_ID,
    REVOLUT_ISSUER,
    REVOLUT_REFRESH_TOKEN,
} = configs

class RevolutService {
    private static PRIVATE_KEY_PATH = path.resolve(__dirname, "privatecert.pem")

    private static http(token: string) {
        return axios.create({
            baseURL: REVOLUT_BASEURL,
            timeout: 90000,
            headers: token
                ? { Authorization: `Bearer ${token}` }
                : { "Content-Type": "application/x-www-form-urlencoded" },
        })
    }

    static async generateAccessToken() {
        try {
            const privateKey = fs.readFileSync(this.PRIVATE_KEY_PATH)

            // 1. Generate the JWT (Client Assertion)
            // Revolut requires 'iss' and 'sub' to be your Client ID
            const payload = {
                iss: REVOLUT_ISSUER,
                sub: REVOLUT_CLIENT_ID,
                aud: "https://revolut.com", // Always this constant
                exp: Math.floor(Date.now() / 1000) + 30 * 60, // 30 mins expiry
            }

            const clientAssertion = jwt.sign(payload, privateKey, {
                algorithm: "RS256",
            })

            // 2. Request the Access Token with correct scopes
            // Important: 'scope' must include 'read', 'write', and 'pay'
            const response = await axios.post(
                `${REVOLUT_BASEURL}/auth/token`,
                new URLSearchParams({
                    grant_type: "refresh_token",
                    refresh_token: REVOLUT_REFRESH_TOKEN,
                    client_id: REVOLUT_CLIENT_ID,
                    client_assertion_type:
                        "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
                    client_assertion: clientAssertion,
                    scope: "read write pay",
                }),
                {
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                }
            )

            return response.data.access_token
        } catch (error: any) {
            console.error(
                "Error generating token:",
                error.response ? error.response.data : error.message
            )
            throw catchError(
                `"Error generating token: ${
                    error.response ? error.response.data : error.message
                }; Revolut Server Error`,
                500
            )
        }
    }

    static async createCounterParty(request: CreateCounterParty) {
        const token = await this.generateAccessToken()

        try {
            const { data } = await this.http(token).post(
                "/counterparty",
                request
            )
            return data as CreateCounterPartyResponse
        } catch (error: any) {
            throw catchError(
                `${error?.response?.data?.message}; Revolut Server Error`,
                500
            )
        }
    }

    static async transfer(request: TransferBody) {
        try {
            const token = await this.generateAccessToken()

            const { data } = await this.http(token).post("/pay", request)

            return data
        } catch (error: any) {
            throw catchError(
                `${error?.response?.data?.message}; Revolut Server Error`,
                500
            )
        }
    }
}

export default RevolutService
