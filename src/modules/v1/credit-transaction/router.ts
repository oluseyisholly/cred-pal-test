/** @format */

import { Router } from "express"
import {
    creditPercentageDifference,
    finalizePayout,
    getAllCreditTransactions,
    getBalance,
    getCreditTransaction,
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
creditTransactionRouter.get("/percentage-change", creditPercentageDifference)


creditTransactionRouter.post(
    "/user/initiate",
    validator.body(initiatePayoutSchema),
    initiatePayout
)

creditTransactionRouter.post("/user/:id/finalize", finalizePayout)

creditTransactionRouter.get("/:id", getCreditTransaction)

export default creditTransactionRouter
