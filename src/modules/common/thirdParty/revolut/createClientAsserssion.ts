/** @format */

import jwt from "jsonwebtoken"
import { configs } from "../../utils/config"

const { REVOLUT_BASEURL } = configs

export function createClientAssertion() {
    const now = Math.floor(Date.now() / 1000)

    return jwt.sign(
        {
            iss: process.env.REVOLUT_CLIENT_ID,
            sub: process.env.REVOLUT_CLIENT_ID,
            aud: REVOLUT_BASEURL,
            iat: now,
            exp: now + 300, // 5 minutes
        },
        process.env.REVOLUT_PRIVATE_KEY as string,
        { algorithm: "RS256" }
    )
}
