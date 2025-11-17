/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { readSchema } from "./validation"
import { fetch, markRead } from "./controller"

const notificationRouter = Router({
    caseSensitive: true,
    strict: true,
})

notificationRouter.post(
    "/read",
    validator.body(readSchema),
    markRead
)
notificationRouter.get("/", fetch)

export default notificationRouter
