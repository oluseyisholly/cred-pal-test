/** @format */

import { Router } from "express"
import {
    finalizePayout,
    getAllCreditTransactions,
    getBalance,
    getUsersCreditTransactions,
    initiatePayout,
    totalBalance,
} from "./controller"
import { initiatePayoutSchema } from "./validation"
import { validator } from "../../common/utils/middleware"

const creditTransactionRouter = Router({
    caseSensitive: true,
    strict: true,
})

creditTransactionRouter.get("/", getAllCreditTransactions)
creditTransactionRouter.get("/user", getUsersCreditTransactions)
creditTransactionRouter.get("/user/balance", getBalance)
creditTransactionRouter.get("/balance", totalBalance)

creditTransactionRouter.post(
    "/user/initiate",
    validator.body(initiatePayoutSchema),
    initiatePayout
)

creditTransactionRouter.post("/user/:id/finalize", finalizePayout)

export default creditTransactionRouter
