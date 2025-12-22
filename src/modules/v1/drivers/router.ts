/** @format */

import { Router } from "express"
import {
    changePasswordSchema,
    createSchema,
    loginSchema,
    resendSchema,
    resetPasswordSchema,
    updateSchema,
    validateChangePasswordRequest,
    validateCreateRequest,
    validateForgotPasswordRequest,
    validateResetPasswordRequest,
    validateUpdateRequest,
} from "./validation"
import { create, fetch, get, login, remove, update, } from "./controller"
import { validator, isAdmin, Authenticate } from "../../common/utils/middleware"

const driverRouter = Router({
    caseSensitive: true,
    strict: true,
})

driverRouter.post(
    "/",
    isAdmin,
    validator.body(createSchema),
    validateCreateRequest,
    create
)
driverRouter.post("/login", validator.body(loginSchema), login)
driverRouter.get("/", Authenticate, fetch)
driverRouter.get("/profile", Authenticate, get)

driverRouter.post(
    "/forgot-password",
    validator.body(resendSchema),
    validateForgotPasswordRequest,
    update
)
driverRouter.post(
    "/reset-password",
    validator.body(resetPasswordSchema),
    validateResetPasswordRequest,
    update
)
driverRouter.patch(
    "/change-password",
    Authenticate,
    validator.body(changePasswordSchema),
    validateChangePasswordRequest,
    update
)
driverRouter.put(
    "/",
    Authenticate,
    validator.body(updateSchema),
    validateUpdateRequest,
    update
)
driverRouter.delete("/:id", Authenticate, isAdmin, remove)


export default driverRouter
