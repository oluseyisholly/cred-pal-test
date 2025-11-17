/** @format */

import { Router } from "express"
import { hasPermission, validator, Authenticate, isAdmin } from "../../common/utils/middleware"
import {
    roleSchema,
    getRolesSchema,
    roleIdSchema,
} from "./validation"
import {
    addRole,
    deleteRole,
    getAllRoles,
    getPermissions,
    getRole,
    updateRole,
} from "./controller"

const roleRouter = Router({
    caseSensitive: true,
    strict: true,
})

roleRouter.get(
    "/permissions",
    Authenticate,
    isAdmin,
    hasPermission({ module: "Role", feature: "canView" }),
    getPermissions
)
roleRouter.get(
    "/",
    validator.query(getRolesSchema),
    getAllRoles
) // Public access for agent signup
roleRouter.get(
    "/:id",
    Authenticate,
    isAdmin,
    hasPermission({ module: "Role", feature: "canView" }),
    validator.params(roleIdSchema),
    getRole
)
roleRouter.delete(
    "/:id",
    Authenticate,
    isAdmin,
    hasPermission({ module: "Role", feature: "canDelete" }),
    validator.params(roleIdSchema),
    deleteRole
)
roleRouter.put(
    "/:id",
    Authenticate,
    isAdmin,
    hasPermission({ module: "Role", feature: "canUpdate" }),
    validator.body(roleSchema),
    updateRole
)
roleRouter.post(
    "/",
    Authenticate,
    isAdmin,
    hasPermission({ module: "Role", feature: "canCreate" }),
    validator.body(roleSchema),
    addRole
)

export default roleRouter
