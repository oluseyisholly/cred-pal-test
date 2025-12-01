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
    validator.body(addAdminSchema),
    validateCreateRequest,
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
