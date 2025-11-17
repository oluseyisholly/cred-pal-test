/** @format */

import { NextFunction, Request, Response } from "express"
import RoleService from "./service"
import { catchError, features, success } from "../../common/utils"
import AdminService from "../admins/service"

export const addRole = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, permission, description } = req.body

        const role = await new RoleService({}).create({
            adminId: req.admin.id as string,
            // req.admin.id as string,
            permission,
            name,
            description,
        })

        return res.status(200).json(success("Role created successfully", role))
    } catch (error) {
        next(error)
    }
}

export const getRole = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params

        const role = await new RoleService({ id }).findOne()
        if (!role) {
            throw catchError("Role not found!", 404)
        }
        return res
            .status(200)
            .json(success("Role retrieved successfully", role))
    } catch (error) {
        next(error)
    }
}

export const getAllRoles = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // const { prev = "", next = "", limit = 10 } = req.query

        const roles = await new RoleService({}).findAll({})

        return res
            .status(200)
            .json(success("Roles retreived successfully", roles))
    } catch (error) {
        next(error)
    }
}

export const updateRole = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, permission, description } = req.body
        const role = await new RoleService({ id: req.params.id }).findOne()

        if (!role) {
            throw catchError("Role not found!", 404)
        }

        const result = await new RoleService({ id: role.id }).update({
            name,
            permission,
            description,
        })

        return res
            .status(200)
            .json(success("Role updated successfully", result))
    } catch (error) {
        next(error)
    }
}

export const deleteRole = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params
        const role = await new RoleService({ id }).findOne()

        if (!role) {
            throw catchError("Role not found!", 404)
        }

        await new RoleService({ id }).delete()

        return res.status(200).json(success("Role deleted successfully", null))
    } catch (error) {
        next(error)
    }
}

export const getPermissions = (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        return res
            .status(200)
            .json(success("Permissions retrieved successfully", { features }))
    } catch (error) {
        next(error)
    }
}

export const getBusinessAdmins = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { state, lga, facility } = req.query
    try {
        const roles = await new RoleService({}).findCanApproveBusinessPlan(
            String(state),
            String(lga),
            String(facility)
        )
        //@ts-ignore
        const roleIds = roles.map(role => role.id || "")
        const admins = await new AdminService({}).getAdminByRoleIds(roleIds)
        const records = admins
            .map(admin => {
                const role = roles.find(
                    //@ts-ignore
                    rol => String(rol.id) === String(admin.role)
                )
                const permission = role?.permission.find(
                    //@ts-ignore
                    per => per.module === "Business Plan"
                )
                //@ts-ignore
                if (permission?.permission?.canApprove) {
                    return {
                        id: admin.id,
                        name: `${admin.firstName} ${admin.lastName}`,
                        //@ts-ignore
                        isFederal: permission?.permission?.isFederal || false,
                        //@ts-ignore
                        isLocal: permission?.permission?.isLocal || false,
                        //@ts-ignore
                        isState: permission?.permission?.isState || false,
                        dateProcessed: null,
                        dateRequested: new Date(),
                        status: "pending",
                    }
                }
            })
            .filter(item => item)
            .filter(item => !item?.isFederal)

        return res.status(200).json(records)
    } catch (error) {
        next(error)
    }
}
