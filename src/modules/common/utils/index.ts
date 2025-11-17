/** @format */

import * as jose from "jose"
import { randomInt } from "crypto"
import { createHash215 } from "../hashings"
import { CreateErr, IAdmin, IUser } from "../../../types"

export const catchError: CreateErr = (
    message,
    code = 403,
    validations = undefined
) => {
    const err = new Error(message)
    // @ts-ignore
    err.code = code
    // @ts-ignore
    err.validations = validations
    return err
}

type PermissionType = {
    module: string
    permissions: Record<string, any>
}

export const tokenize = async (
    data:
        | (Partial<IUser> & {
              bvn?: string
              nin?: string
              invited?: boolean
              username?: string
              profileId?: string
              tier?: number | null
              profileComplete?: boolean
          })
        | (Partial<IAdmin> & {
              isAdmin: boolean
              roleName: string
              permissions: typeof features
          }),
    expiry = "1d"
) => {
    const jwk = {
        kty: "RSA",
        n: "whYOFK2Ocbbpb_zVypi9SeKiNUqKQH0zTKN1-6fpCTu6ZalGI82s7XK3tan4dJt90ptUPKD2zvxqTzFNfx4HHHsrYCf2-FMLn1VTJfQazA2BvJqAwcpW1bqRUEty8tS_Yv4hRvWfQPcc2Gc3-_fQOOW57zVy-rNoJc744kb30NjQxdGp03J2S3GLQu7oKtSDDPooQHD38PEMNnITf0pj-KgDPjymkMGoJlO3aKppsjfbt_AH6GGdRghYRLOUwQU-h-ofWHR3lbYiKtXPn5dN24kiHy61e3VAQ9_YAZlwXC_99GGtw_NpghFAuM4P1JDn0DppJldy3PGFC0GfBCZASw",
        e: "AQAB",
        d: "VuVE_KEP6323WjpbBdAIv7HGahGrgGANvbxZsIhm34lsVOPK0XDegZkhAybMZHjRhp-gwVxX5ChC-J3cUpOBH5FNxElgW6HizD2Jcq6t6LoLYgPSrfEHm71iHg8JsgrqfUnGYFzMJmv88C6WdCtpgG_qJV1K00_Ly1G1QKoBffEs-v4fAMJrCbUdCz1qWto-PU-HLMEo-krfEpGgcmtZeRlDADh8cETMQlgQfQX2VWq_aAP4a1SXmo-j0cvRU4W5Fj0RVwNesIpetX2ZFz4p_JmB5sWFEj_fC7h5z2lq-6Bme2T3BHtXkIxoBW0_pYVnASC8P2puO5FnVxDmWuHDYQ",
        p: "07rgXd_tLUhVRF_g1OaqRZh5uZ8hiLWUSU0vu9coOaQcatSqjQlIwLW8UdKv_38GrmpIfgcEVQjzq6rFBowUm9zWBO9Eq6enpasYJBOeD8EMeDK-nsST57HjPVOCvoVC5ZX-cozPXna3iRNZ1TVYBY3smn0IaxysIK-zxESf4pM",
        q: "6qrE9TPhCS5iNR7QrKThunLu6t4H_8CkYRPLbvOIt2MgZyPLiZCsvdkTVSOX76QQEXt7Y0nTNua69q3K3Jhf-YOkPSJsWTxgrfOnjoDvRKzbW3OExIMm7D99fVBODuNWinjYgUwGSqGAsb_3TKhtI-Gr5ls3fn6B6oEjVL0dpmk",
        dp: "mHqjrFdgelT2OyiFRS3dAAPf3cLxJoAGC4gP0UoQyPocEP-Y17sQ7t-ygIanguubBy65iDFLeGXa_g0cmSt2iAzRAHrDzI8P1-pQl2KdWSEg9ssspjBRh_F_AiJLLSPRWn_b3-jySkhawtfxwO8Kte1QsK1My765Y0zFvJnjPws",
        dq: "KmjaV4YcsVAUp4z-IXVa5htHWmLuByaFjpXJOjABEUN0467wZdgjn9vPRp-8Ia8AyGgMkJES_uUL_PDDrMJM9gb4c6P4-NeUkVtreLGMjFjA-_IQmIMrUZ7XywHsWXx0c2oLlrJqoKo3W-hZhR0bPFTYgDUT_mRWjk7wV6wl46E",
        qi: "iYltkV_4PmQDfZfGFpzn2UtYEKyhy-9t3Vy8Mw2VHLAADKGwJvVK5ficQAr2atIF1-agXY2bd6KV-w52zR8rmZfTr0gobzYIyqHczOm13t7uXJv2WygY7QEC2OGjdxa2Fr9RnvS99ozMa5nomZBqTqT7z5QV33czjPRCjvg6FcE",
    }
    const privateKey = await jose.importJWK(jwk, "RS256")
    const token = await new jose.SignJWT(data)
        .setProtectedHeader({ alg: "RS256" })
        .setIssuedAt(new Date().getTime())
        .setExpirationTime(expiry)
        .sign(privateKey)

    return token
}

//encryptData(JSON.stringify(data))
export const success = (msg: string, data: any, meta?: object) => ({
    data,
    status: true,
    message: msg,
    ...(meta && { meta }),
})

export function generateRandomDigit(min: number, max: number) {
    return randomInt(min, max)
}

export function generateOTP(): number {
    return Math.floor(1000 + Math.random() * 9000)
}

export const createReference = (name: string) => {
    return `${name.toUpperCase()}-${randomInt(
        111111111,
        999999999
    )}-${new Date().getTime()}`
}

export const getCode = () => {
    const code = generateRandomDigit(1111, 9999)
    const hash = createHash215(code.toString())
    return { code, hash }
}

export const compareCode = (code: string, hash: string) =>
    createHash215(code) === hash

export const acceptedFormats = ["image/png", "image/jpeg", "application/pdf"]

export const checkSimilarity = (name: string, nameResponse: string) => {
    const userFullNameSet = new Set([...name.toLowerCase()])
    const apiFullNameSet = new Set([...nameResponse.toLowerCase()])

    const intersection = new Set(
        [...userFullNameSet].filter(x => apiFullNameSet.has(x))
    )
    const union = new Set([...userFullNameSet, ...apiFullNameSet])

    const similarity = intersection.size / union.size
    return similarity * 100
}

export function generateAgentCode(firstName: string, lastName: string) {
    // Take the first character of each name and make uppercase
    const initials =
        (firstName[0] || "").toUpperCase() + (lastName[0] || "").toUpperCase()

    // Generate 9 random digits
    const randomDigits = Array.from({ length: 9 }, () =>
        Math.floor(Math.random() * 10)
    ).join("")

    return initials + randomDigits
}

const basePermission = {
    canCreate: false,
    canView: false,
    canUpdate: false,
    canDelete: false,
}

export const features = [
    {
        module: "Admin",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Wallet",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Role",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Investor",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Plots",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Agent",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Audit",
        permissions: {
            canView: false,
        },
    },
    {
        module: "Request",
        permissions: {
            canTreat: false,
        },
    },
    {
        module: "Blog",
        permissions: {
            ...basePermission,
        },
    },
]

export function findAction(
    moduleKey: string,
    actionKey: string,
    permissions: PermissionType[]
): boolean {
    try {
        const permission = permissions.find(item => item.module == moduleKey)
        return permission?.permissions[actionKey]
    } catch (err) {
        return false
    }
}
export function getAbbreviation(input: string) {
    // Split input by spaces and filter out empty entries
    const words = input.trim().split(/\s+/).filter(Boolean)

    if (words.length === 1) {
        // If only one word, take the first 2 letters
        return words[0].substring(0, 2).toUpperCase()
    }

    // Otherwise, take the first letter of each of the first two words
    return (words[0][0] + words[1][0]).toUpperCase()
}

export function getLastAbbreviation(input: string) {
  const words = input.trim().split(/\s+/).filter(Boolean)

  if (words.length === 0) return ''

  const lastWord = words[words.length - 1]
  return lastWord[0].toUpperCase()
}
