/** @format */

import { Router } from "express"
import {
    getAllCreditTransactions,
    getBalance,
    getUsersCreditTransactions,
    initiatePayout,
} from "./controller"

const creditTransactionRouter = Router({
    caseSensitive: true,
    strict: true,
})

creditTransactionRouter.get("/", getAllCreditTransactions)
creditTransactionRouter.get("/user", getUsersCreditTransactions)
creditTransactionRouter.get("/user/balance", getBalance)
creditTransactionRouter.get("/user/initiate", initiatePayout)

export default creditTransactionRouter
