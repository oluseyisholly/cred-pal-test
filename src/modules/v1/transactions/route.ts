/** @format */

import { Router } from "express"
import { Authenticate } from "../../common/utils/middleware"
import {
    dashboard,
    fetch,
    fetchCsv,
    get,
} from "./controller"

const transactionRouter = Router({
    caseSensitive: true,
    strict: true,
})

transactionRouter.get("/", Authenticate, fetch)
transactionRouter.get("/dashboard", Authenticate, dashboard)
transactionRouter.get("/download", Authenticate, fetchCsv)
transactionRouter.get("/:id", Authenticate, get)

export default transactionRouter
