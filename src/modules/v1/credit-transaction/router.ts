/** @format */

import { Router } from "express"
import {
    getAllCreditTransactions,
    getUsersCreditTransactions,
} from "./controller"

const creditTransactionRouter = Router({
    caseSensitive: true,
    strict: true,
})

creditTransactionRouter.get("/", getAllCreditTransactions)
creditTransactionRouter.get("/user/:id", getUsersCreditTransactions)

export default creditTransactionRouter
