/** @format */

import { Router } from "express"
import {
    addAdminSchema,
    changePasswordSchema,
    emailSchema,
    idSchema,
    loginSchema,
    paginationSchema,
    resetSchema,
    updateAdminSchema,
    validateCreateRequest,
    verifyAdminSchema,
    resendAdminSchema,
    validateVerifyAdminRequest,
    validateResendAdminRequest,
} from "./validation"
import {
    addAdmin,
    adminForgotPassword,
    adminLogin,
    adminResetPassword,
    changePassword,
    deActivateAdmin,
    deleteAdmin,
    getAdmin,
    getAdminAsAgents,
    getAdmins,
    updateAdmin,
} from "./controller"
import {
    validator,
    Authenticate,
    isAdmin,
    hasPermission,
} from "../../common/utils/middleware"
import { allowOwnProfileAccess } from "./helper"

const adminRouter = Router({
    caseSensitive: true,
    strict: true,
})

adminRouter.post("/login", validator.body(loginSchema), adminLogin)
adminRouter.patch(
    "/verify",
    validator.body(verifyAdminSchema),
    validateVerifyAdminRequest,
    updateAdmin
)
adminRouter.post(
    "/resend-verification",
    validator.body(resendAdminSchema),
    validateResendAdminRequest,
    updateAdmin
)
adminRouter.post(
    "/forgot-password",
    validator.body(emailSchema),
    adminForgotPassword
)
adminRouter.post(
    "/reset-password",
    validator.body(resetSchema),
    adminResetPassword
)
adminRouter.patch(
    "/change-password",
    Authenticate,
    validator.body(changePasswordSchema),
    changePassword
)

adminRouter.post(
    "/",
    validateCreateRequest,
    validator.body(addAdminSchema),
    addAdmin
)
adminRouter.get(
    "/",
    Authenticate,
    isAdmin,
    hasPermission({ module: "Admin", feature: "canView" }),
    validator.query(paginationSchema),
    getAdmins
)

adminRouter.get(
    "/agents",
    Authenticate,
    isAdmin,
    hasPermission({ module: "Admin", feature: "canView" }),
    validator.query(paginationSchema),
    getAdminAsAgents
)

adminRouter.post("/deactivate/:id", Authenticate, deActivateAdmin)

adminRouter
    .route("/:id")
    .get(
        Authenticate,
        isAdmin,
        allowOwnProfileAccess(hasPermission),
        validator.params(idSchema),
        getAdmin
    )
    .delete(
        Authenticate,
        isAdmin,
        hasPermission({ module: "Admin", feature: "canDelete" }),
        validator.params(idSchema),
        deleteAdmin
    )
    .put(
        Authenticate,
        isAdmin,
        hasPermission({ module: "Admin", feature: "canUpdate" }),
        validator.body(updateAdminSchema),
        updateAdmin
    )

export default adminRouter
