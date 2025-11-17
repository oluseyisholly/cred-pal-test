/** @format */

import { createHash } from "crypto"
import { AES, enc } from "crypto-js"
import { compareSync, genSaltSync, hashSync } from "bcrypt"
import { configs } from "../utils/config"


export const hashPassword = (password: string) => {
    const salt = genSaltSync(10)
    return hashSync(password, salt)
}

export const matchPassword = (password: string, hash: string) =>
    compareSync(password, hash)

export const createHash215 = (value: string) => {
    const Hash = createHash("sha512");
    return Hash.update(value, "utf-8").digest("hex")
}

export const decryptData = (message: string) => {
    const enMessage = AES.decrypt(message, configs.ENCRYPTIONKEY)
    const data = enMessage.toString(enc.Utf8)
    return data
}

export const encryptData = (message: string) => {
    const bytes = AES.encrypt(message, configs.ENCRYPTIONKEY)
    return bytes.toString()
}
