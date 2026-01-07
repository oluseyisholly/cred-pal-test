/** @format */

import { Router } from "express"
import {
    accountSchema,
    addressSchema,
    changePasswordSchema,
    createSchema,
    loginSchema,
    notificationPreferencesSchema,
    onboardingSchema,
    resendSchema,
    resetPasswordSchema,
    statusSchema,
    updateSchema,
    validateAddressRequest,
    validateChangePasswordRequest,
    validateCreateRequest,
    validateForgotPasswordRequest,
    validateNotificationPreferencesRequest,
    validateOnboardRequest,
    validateResendRequest,
    validateResetPasswordRequest,
    validateStateRequest,
    validateStatusRequest,
    validateUpdateRequest,
    verifyLoginSchema,
} from "./validation"
import {
    CounterParty,
    countUsers,
    create,
    dashboard,
    download,
    fetch,
    get,
    login,
    remove,
    update,
    uploadProfilePhoto,
    verifyLogin,
} from "./controller"
import { validator, isAdmin, Authenticate } from "../../common/utils/middleware"

const userRouter = Router({
    caseSensitive: true,
    strict: true,
})

userRouter.post(
    "/",
    validator.body(createSchema),
    validateCreateRequest,
    create
)
userRouter.post("/login", validator.body(loginSchema), login)
userRouter.post("/verify", validator.body(verifyLoginSchema), verifyLogin)
userRouter.get("/", Authenticate, fetch)
userRouter.get("/counts", Authenticate, dashboard)
userRouter.patch(
    "/onboard",
    Authenticate,
    validator.body(onboardingSchema),
    validateOnboardRequest,
    update
)
userRouter.post(
    "/resend-verification",
    validator.body(resendSchema),
    validateResendRequest,
    update
)
userRouter.post(
    "/forgot-password",
    validator.body(resendSchema),
    validateForgotPasswordRequest,
    update
)

userRouter.post("/counter-party", CounterParty)

userRouter.get("/total", countUsers)

userRouter.post(
    "/reset-password",
    validator.body(resetPasswordSchema),
    validateResetPasswordRequest,
    update
)
userRouter.post(
    "/change-password",
    Authenticate,
    validator.body(changePasswordSchema),
    validateChangePasswordRequest,
    update
)
userRouter.put(
    "/",
    Authenticate,
    validator.body(updateSchema),
    validateUpdateRequest,
    update
)
userRouter.patch(
    "/address",
    Authenticate,
    validator.body(addressSchema),
    validateAddressRequest,
    update
)
userRouter.get("/download", Authenticate, isAdmin, download)
userRouter.get("/profile", Authenticate, get)

userRouter.patch(
    "/change-status",
    validator.body(statusSchema),
    validateStatusRequest,
    update
)
userRouter.patch(
    "/account-state",
    validator.body(accountSchema),
    validateStateRequest,
    update
)

userRouter.patch(
    "/notification-preferences",
    Authenticate,
    validator.body(notificationPreferencesSchema),
    validateNotificationPreferencesRequest,
    update
)
userRouter.post("/upload-profile-photo", Authenticate, uploadProfilePhoto)

userRouter.get("/:id", Authenticate, get)
userRouter.delete("/:id", Authenticate, isAdmin, remove)

export default userRouter
