/** @format */

import { Router } from "express"
import { get, getApplicationBookBalance } from "./controller"


const walletRouter = Router({
    caseSensitive: true,
    strict: true,
})


walletRouter.get("/", get)
walletRouter.get("/application-balance", getApplicationBookBalance)

export default walletRouter
