/** @format */

// import { catchError } from "./index"

export const validateEnvs = (values: string[]) => {
    // console.log({ values })
    const omitEnvs = ["PORT", "NODE_ENV"]
    return values.map(value => {
        if (
            typeof process.env[value] !== "string" &&
            !omitEnvs.includes(value)
        ) {
            throw new Error(`Add ${value} to env`)
        }
        return value
    })
}

const getEnv = (key: string) => String(process.env[key])

export const configs = {
    PORT: getEnv("PORT"),
    DB_HOST: getEnv("DB_HOST"),
    DB_PORT: getEnv("DB_PORT"),
    DB_USER: getEnv("DB_USER"),
    DB_NAME: getEnv("DB_NAME"),
    DB_PASS: getEnv("DB_PASS"),
    NODE_ENV: getEnv("NODE_ENV"),
    BVN_MATCH: getEnv("BVN_MATCH"),
    NIN_MATCH: getEnv("NIN_MATCH"),
    S3_REGION: getEnv("S3_REGION"),
    CLOUD_KEY: getEnv("CLOUD_KEY"),
    CLOUD_NAME: getEnv("CLOUD_NAME"),
    MONGO_DB_URL: getEnv("MONGO_DB_URL"),
    CLOUD_SECRET: getEnv("CLOUD_SECRET"),
    ENCRYPTIONIV: getEnv("ENCRYPTIONIV"),
    S3_ACCESS_KEY: getEnv("S3_ACCESS_KEY"),
    ENCRYPTIONKEY: getEnv("ENCRYPTIONKEY"),
    ALAT_URL: getEnv("ALAT_URL"),
    FIREBASE_PROJECT_ID: getEnv("FIREBASE_PROJECT_ID"),
    FIREBASE_CLIENT_EMAIL: getEnv("FIREBASE_CLIENT_EMAIL"),
    ALAT_BUSINESS_ID: getEnv("ALAT_BUSINESS_ID"),
    S3_UPLOAD_BASE: getEnv("S3_UPLOAD_BASE"),
    S3_BUCKET_NAME: getEnv("S3_BUCKET_NAME"),
    MONNIFY_API_KEY: getEnv("MONNIFY_API_KEY"),
    MONNIFY_BASEURL: getEnv("MONNIFY_BASEURL"),
    S3_ACCESS_SECRET: getEnv("S3_ACCESS_SECRET"),
    YOUVERIFY_API_KEY: getEnv("YOUVERIFY_API_KEY"),
    YOUVERIFY_BASEURL: getEnv("YOUVERIFY_BASEURL"),
    MONNIFY_SECRET_KEY: getEnv("MONNIFY_SECRET_KEY"),
    NOTIFICATION_SERVICE_URL: getEnv("NOTIFICATION_SERVICE_URL"),
    REVOLUT_BASEURL: getEnv("REVOLUT_BASEURL"),
    REVOLUT_CLIENT_ID: getEnv("REVOLUT_CLIENT_ID"),
    REVOLUT_CURRENCY: getEnv("REVOLUT_CURRENCY"),
    REVOLUT_COUNTRY: getEnv("REVOLUT_COUNTRY"),
    REVOLUT_ISSUER: getEnv("REVOLUT_ISSUER"),
    REVOLUT_REFRESH_TOKEN: getEnv("REVOLUT_REFRESH_TOKEN"),

    ZOLD_ACCOUNT_ID: getEnv("ZOLD_ACCOUNT_ID"),
}

validateEnvs(Object.keys(configs))
