/** @format */

import { Router } from "express"
import { hasPermission, validator } from "../../common/utils/middleware"
import { roleSchema, getRolesSchema, roleIdSchema } from "./validation"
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

roleRouter.post(
    "/",
    hasPermission({ module: "Role", feature: "canCreate" }),
    validator.body(roleSchema),
    addRole
)

roleRouter.get(
    "/permissions",
    hasPermission({ module: "Role", feature: "canView" }),
    getPermissions
)

roleRouter.get("/", hasPermission({ module: "Role", feature: "canView" }), validator.query(getRolesSchema), getAllRoles)

roleRouter.get(
    "/:id",
    hasPermission({ module: "Role", feature: "canView" }),
    validator.params(roleIdSchema),
    getRole
)

roleRouter.delete(
    "/:id",
    hasPermission({ module: "Role", feature: "canDelete" }),
    validator.params(roleIdSchema),
    deleteRole
)

roleRouter.put(
    "/:id",
    hasPermission({ module: "Role", feature: "canUpdate" }),
    validator.body(roleSchema),
    updateRole
)

export default roleRouter
