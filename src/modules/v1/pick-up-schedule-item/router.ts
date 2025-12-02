/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { createSchema } from "./validation"
import { get, createOrUpdate, verifyBVN, confirmBVNOTP } from "./controller"

const kycRouter = Router({
    caseSensitive: true,
    strict: true,
})

kycRouter.post(
    "/",
    validator.body(createSchema),
    createOrUpdate
)
kycRouter.get("/", get)
kycRouter.get("/verify-bvn", verifyBVN)
kycRouter.post("/verify-bvn", confirmBVNOTP)

export default kycRouter
