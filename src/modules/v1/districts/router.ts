/** @format */

import { Router } from "express"
import {
    createSchema,
    updateSchema,
    validateCreateRequest,
    validateUpdateRequest,
} from "./validation"
import { create, fetch, get, remove, update, } from "./controller"
import { validator, isAdmin, Authenticate } from "../../common/utils/middleware"

const districtRouter = Router({
    caseSensitive: true,
    strict: true,
})

districtRouter.post(
    "/",
    Authenticate,
    isAdmin,
    validator.body(createSchema),
    validateCreateRequest,
    create
)
districtRouter.get("/", fetch)
districtRouter.get("/:id", Authenticate, get)
districtRouter.put(
    "/:id",
    Authenticate,
    validator.body(updateSchema),
    validateUpdateRequest,
    update
)
districtRouter.delete("/:id", Authenticate, remove)


export default districtRouter
