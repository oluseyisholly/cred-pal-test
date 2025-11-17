/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { fetchSchema } from "./validation"
import { fetch, fetchCsv } from "./controller"

const auditTrailRouter = Router({
    caseSensitive: true,
    strict: true,
})

auditTrailRouter.get("/", validator.query(fetchSchema), fetch)
auditTrailRouter.get("/download", validator.query(fetchSchema), fetchCsv)

export default auditTrailRouter
