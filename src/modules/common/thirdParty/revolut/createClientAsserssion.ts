/** @format */

import jwt from "jsonwebtoken"
import { configs } from "../../utils/config"

const { REVOLUT_BASEURL , REVOLUT_CLIENT_ID} = configs

export function createClientAssertion() {
    const now = Math.floor(Date.now() / 1000)

    return jwt.sign(
        {
            iss: REVOLUT_CLIENT_ID,
            sub: REVOLUT_CLIENT_ID,
            aud: REVOLUT_BASEURL,
            iat: now,
            exp: now + 300, // 5 minutes
        },
        REVOLUT_CLIENT_ID as string,
        { algorithm: "RS256" }
    )
}
