/** @format */

import { Router } from "express"
import {
    accountSchema,
    changePasswordSchema,
    createSchema,
    loginSchema,
    notificationPreferencesSchema,
    resendSchema,
    resetPasswordSchema,
    statusSchema,
    updateSchema,
    validateChangePasswordRequest,
    validateCreateRequest,
    validateForgotPasswordRequest,
    validateNotificationPreferencesRequest,
    validateResendRequest,
    validateResetPasswordRequest,
    validateStateRequest,
    validateStatusRequest,
    validateUpdateRequest,
    validateVerifyRequest,
    verifyLoginSchema,
    verifySchema,
} from "./validation"
import { create, dashboard, download, fetch, get, login, remove, update, uploadProfilePhoto } from "./controller"
import { validator, isAdmin, Authenticate } from "../../common/utils/middleware"

const investorRouter = Router({
    caseSensitive: true,
    strict: true,
})

investorRouter.post(
    "/",
    validator.body(createSchema),
    validateCreateRequest,
    create
)
investorRouter.post("/login", validator.body(loginSchema), login)
investorRouter.post("/verify-login", validator.body(verifyLoginSchema), login)
investorRouter.get("/", Authenticate, fetch)
investorRouter.get("/counts", Authenticate, dashboard)
investorRouter.patch(
    "/verify",
    validator.body(verifySchema),
    validateVerifyRequest,
    update
)
investorRouter.post(
    "/resend-verification",
    validator.body(resendSchema),
    validateResendRequest,
    update
)
investorRouter.post(
    "/forgot-password",
    validator.body(resendSchema),
    validateForgotPasswordRequest,
    update
)
investorRouter.post(
    "/reset-password",
    validator.body(resetPasswordSchema),
    validateResetPasswordRequest,
    update
)
investorRouter.post(
    "/change-password",
    Authenticate,
    validator.body(changePasswordSchema),
    validateChangePasswordRequest,
    update
)
investorRouter.put(
    "/",
    validator.body(updateSchema),
    validateUpdateRequest,
    update
)
investorRouter.delete("/:id", Authenticate, isAdmin, remove)
investorRouter.get("/download", Authenticate, isAdmin, download)
investorRouter.get("/:id", Authenticate, get)
investorRouter.patch(
    "/change-status",
    validator.body(statusSchema),
    validateStatusRequest,
    update
)
investorRouter.patch(
    "/account-state",
    validator.body(accountSchema),
    validateStateRequest,
    update
)
investorRouter.patch(
    "/notification-preferences",
    Authenticate,
    validator.body(notificationPreferencesSchema),
    validateNotificationPreferencesRequest,
    update
)
investorRouter.post(
    "/upload-profile-photo",
    Authenticate,
    uploadProfilePhoto
)

export default investorRouter
