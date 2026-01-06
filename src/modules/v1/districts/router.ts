/** @format */

import { Router } from "express"
import {
    createSchema,
    updateSchema,
    validateCreateRequest,
    validateUpdateRequest,
} from "./validation"
import { create, fetch, get, remove, update, } from "./controller"
import { validator, isAdmin } from "../../common/utils/middleware"

const districtRouter = Router({
    caseSensitive: true,
    strict: true,
})

districtRouter.post(
    "/",
    isAdmin,
    validator.body(createSchema),
    validateCreateRequest,
    create
)
districtRouter.get("/", fetch)
districtRouter.get("/:id", get)
districtRouter.put(
    "/:id",
    validator.body(updateSchema),
    validateUpdateRequest,
    update
)
districtRouter.delete("/:id", remove)


export default districtRouter
