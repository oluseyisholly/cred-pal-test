/** @format */

import { Router } from "express"
import {
    finalizePayout,
    getAllCreditTransactions,
    getBalance,
    getUsersCreditTransactions,
    initiatePayout,
} from "./controller"
import { initiatePayoutSchema, validateDocumentUpload } from "./validation"
import { validator } from "../../common/utils/middleware"

const creditTransactionRouter = Router({
    caseSensitive: true,
    strict: true,
})

creditTransactionRouter.get("/", getAllCreditTransactions)
creditTransactionRouter.get("/user", getUsersCreditTransactions)
creditTransactionRouter.get("/user/balance", getBalance)
creditTransactionRouter.post(
    "/user/initiate",
    validator.body(initiatePayoutSchema),
    initiatePayout
)

creditTransactionRouter.post(
    "/:id/redeem",
    validator.body(initiatePayoutSchema),
    initiatePayout
)

creditTransactionRouter.post(
    "/user/upload-document",
    validateDocumentUpload,
    finalizePayout
)

export default creditTransactionRouter
