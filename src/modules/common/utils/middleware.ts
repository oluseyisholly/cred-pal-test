/** @format */

import { Schema } from "zod"
import { isAfter } from "date-fns"
import { Request, Response, NextFunction } from "express"
import { catchError } from "."
import Logger from "../logger"
import { decryptData } from "../hashings"
import AdminService from "../../v1/admins/service"
import { AppError, PermissionList, TModules } from "../../../types"
import RoleService from "../../v1/roles/service"
import UserService from "../../v1/users/service"
import DriverService from "../../v1/drivers/service"

export const Authenticate = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        console.log("I AM HERE HERE HERE")
        const tokenKey = req.get("Authorization")
        const token = tokenKey?.split(" ")[1]
        if (!token) throw catchError("No Authorization header provided", 401)

        console.log("TOKEN:", token)

        const dcypToken = decryptData(token)

        console.log("DECRYPTED TOKEN:", dcypToken)

        const user = JSON.parse(dcypToken)

        if (isAfter(user.exp, new Date())) {
            throw catchError("Session expired.")
        }
        if (user?.isDriver) {
            const driverExist = await new DriverService({
                id: user.id,
                isActive: true,
            }).findOne()

            if (!driverExist) throw catchError("You're not authorized!", 400)
            if (!driverExist.isActive)
                throw catchError("You're not authorized!", 400)

            req.user = {
                id: driverExist.id,
                firstName: driverExist.firstName,
                lastName: driverExist.lastName,
                email: driverExist.email,
                isActive: driverExist.isActive,
            }
        } else if (!user.isAdmin) {
            const userExist = await new UserService({
                id: user.id,
                isActive: true,
            }).findOne()

            if (!userExist) throw catchError("You're not authorized!", 400)
            if (!userExist.isActive)
                throw catchError("You're not authorized!", 400)
            if (!userExist.verified)
                throw catchError("You're not authorized!", 400)
            console.log(userExist)

            req.user = {
                id: userExist.id,
                firstName: userExist.firstName,
                lastName: userExist.lastName,
                email: userExist.email,
                verified: userExist.verified,
            }
        } else {
            const admin = await new AdminService({
                id: user.id,
                isActive: true,
            }).findOne()

            if (!admin) throw catchError("You're not authorized!", 400)
            const role = await new RoleService({ id: admin.roleId }).findOne()
            if (!role)
                throw catchError(
                    "You are not assigned a role. Contact Admin!",
                    400
                )

            req.admin = {
                id: admin.id,
                name: admin.name,
                isAdmin: true,
                permissions: role.permission,
                roleName: role.name,
                roleId: role.id,
            }
        }

        return next()
    } catch (error) {
        next(error)
    }
}

export const bodyHandler = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const bodyMethod = ["POST", "PUT", "PATCH"]
    try {
        const bodyProperties = Object.values(req.body)
        if (bodyMethod.includes(req.method) && bodyProperties.length) {
            if (!req.body.payload)
                throw catchError("Request not properly formated", 403)
            const decryptPayload = decryptData(req.body.payload)

            let parsedData = {}
            if (
                decryptPayload.startsWith('"') &&
                decryptPayload.endsWith('"')
            ) {
                parsedData = JSON.parse(JSON.parse(decryptPayload))
            } else {
                parsedData = JSON.parse(decryptPayload)
            }

            if (Array.isArray(parsedData)) {
                req.body = parsedData
            } else {
                req.body = {
                    ...parsedData,
                }
            }
        }

        return next()
    } catch (error) {
        next(error)
    }
}

export const errorHandler = (
    error: AppError,
    _req: any,
    res: Response,
    _next: any
) => {
    try {
        console.log({ error })
        let code = error.code || 500
        let msg = error.message || "error completing request"

        Logger.addLog("error", "GENERAL ERROR", error)

        return res.status(code).json({ status: false, message: msg })
    } catch (e) {
        return res.status(500).json({ status: false })
    }
}

export const isAdmin = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const admin = req.admin

        if (!admin || !admin.isAdmin) {
            throw catchError("You have no access!", 404)
        }

        next()
    } catch (error) {
        next(error)
    }
}

export const hasPermission = ({
    module,
    feature,
}: {
    module: TModules
    feature: PermissionList
}) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        try {
            let permissions = null

            if (req.user) {
                //permissions = req.user.permissions
            } else if (req.admin) {
                permissions = req.admin.permissions
            } else {
                throw catchError("You are not permitted!")
            }

            const modulePermissions = permissions?.find(
                item => item.module === module
            )

            if (!modulePermissions) {
                throw catchError("You are not permitted!")
            }

            const hasProperty =
                modulePermissions.permissions.hasOwnProperty(feature)
            //@ts-ignore
            if (!hasProperty || !modulePermissions.permissions[feature]) {
                throw catchError("You are not permitted!")
            }

            next()
        } catch (error) {
            next(error)
        }
    }
}

export const hasModule = (module: TModules) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        try {
            let permissions = null
            if (req.user) {
                //permissions = req.user.permissions
            } else if (req.admin) {
                permissions = req.admin.permissions
            } else {
                throw catchError("You are not permitted!")
            }
            const hasModule = permissions?.find(item => item.module === module)

            if (hasModule) {
                //@ts-ignore
                req["featureModule"] = hasModule
                next()
            } else {
                throw catchError("You are not permitted!")
            }
        } catch (error) {
            next(error)
        }
    }
}

export class validator {
    static body(schema: Schema) {
        return (req: Request, _res: Response, next: NextFunction) => {
            try {
                schema.parse(req.body)
                return next()
            } catch (error: any) {
                let message
                const issues = error.issues[0]
                if (issues.code === "unrecognized_keys") {
                    message = `The following keys are not allowed ${issues.keys.join(
                        ", "
                    )}`
                } else {
                    message = issues.message
                }
                throw catchError(message, 400)
            }
        }
    }

    static query(schema: Schema) {
        return (req: Request, _res: Response, next: NextFunction) => {
            try {
                schema.parse(req.query)
                return next()
            } catch (error: any) {
                let message
                const issues = error.issues[0]
                if (issues.code === "unrecognized_keys") {
                    message = `The following keys are not allowed ${issues.keys.join(
                        ", "
                    )}`
                } else {
                    message = issues.message
                }
                throw catchError(message, 400)
            }
        }
    }

    static params(schema: Schema) {
        return (req: Request, _res: Response, next: NextFunction) => {
            try {
                schema.parse(req.params)
                return next()
            } catch (error: any) {
                let message
                const issues = error.issues[0]
                if (issues.code === "unrecognized_keys") {
                    message = `The following keys are not allowed ${issues.keys.join(
                        ", "
                    )}`
                } else {
                    message = issues.message
                }
                throw catchError(message, 400)
            }
        }
    }
}
