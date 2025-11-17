/** @format */

import { Schema } from "zod"
import * as jose from "jose"
import { isAfter } from "date-fns"
import { Request, Response, NextFunction } from "express"
import { catchError } from "."
import Logger from "../logger"
import { decryptData } from "../hashings"
import AdminService from "../../v1/admins/service"
import {
    AdminToken,
    AppError,
    PermissionList,
    TModules,
    UserToken,
} from "../../../types"
import RoleService from "../../v1/roles/service"
import InvestorService from "../../v1/users/service"

export const Authenticate = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const tokenKey = req.get("Authorization")
        const token = tokenKey?.split(" ")[1]
        if (!token && req.originalUrl.includes("investors")) {
            return next()
        }

        if (!token) throw catchError("No Authorization header provided", 401)

        const user = jose.decodeJwt(token) as unknown as UserToken | AdminToken

        if (isAfter(user.exp, new Date())) {
            throw catchError("Session expired.")
        }

        if (!user.isAdmin) {
            const investor = await new InvestorService({
                id: user.id,
                isActive: true,
            }).findOne()

            if (!investor) throw catchError("You're not authorized!", 400)
            req.user = {
                id: investor.id,
                firstName: investor.firstName,
                lastName: investor.lastName,
                email: investor.email,
                verified: investor.verified,
                status: investor.status,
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
                firstName: admin.firstName,
                lastName: admin.lastName,
                isAdmin: true,
                permissions: role.permission,
                roleName: role.name,
                roleId: role.id,
                agentCode: admin.agentCode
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
                // console.log("Admin permissions:", JSON.stringify(permissions, null, 2));
            } else {
                throw catchError("You are not permitted!")
            }



            const modulePermissions = permissions?.find(
                item => item.module === module,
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
                throw catchError(message, 402)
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
                throw catchError(message, 402)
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
                throw catchError(message, 402)
            }
        }
    }
}
