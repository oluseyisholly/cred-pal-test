/** @format */

import { Request, Response, NextFunction } from "express"
import { differenceInMinutes } from "date-fns"
import {
    catchError,
    compareCode,
    getCode,
    success,
    tokenize,
} from "../../common/utils"
import AdminService from "./service"
import { CODE_EXPIRY } from "../../common/utils/constants"
import { hashPassword, matchPassword } from "../../common/hashings"
import { recordAudit } from "../audit-trails/controller"
import db from "../../../database/postgres/models"
import { composeFilter } from "./helper"
import { IAdmin } from "../../../types"

export const addAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const transaction = await db.sequelize.transaction()

    try {
        const {
            name,
            email,
            roleId,
            password,
            phoneNumber,
            gender,
            countryCode,
        } = req.body

        const checkAdmin = await new AdminService({}).findByPhoneOrEmail(
            phoneNumber,
            email
        )
        if (checkAdmin) {
            throw catchError("Admin with email/phone number exist", 400)
        }

        let finalPassword = password

        const admin = await new AdminService({})
            .create(
                {
                    name,
                    email,
                    password: hashPassword(finalPassword),
                    isActive: true,
                    roleId,
                    phoneNumber,
                    meta: {
                        ...req.admin,
                        countryCode,
                    },
                    gender,
                },
                transaction
            )
            .catch(e => {
                throw catchError("Error processing request")
            })

        if (req.admin?.id) {
            recordAudit({
                activity: `${req.admin.name} added ${name} as Admin`,
                adminId: String(req.admin.id),
                meta: {
                    operator: req.admin,
                    addedAdmin: admin,
                },
            })
        }

        // Commit the transaction if everything succeeds
        await transaction.commit()

        return res
            .status(200)
            .json(success("Admin created successfully", admin))
    } catch (error) {
        await transaction.rollback()
        next(error)
    }
}

export const getAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params
        let admin = await new AdminService({ id }).findOne([
            {
                model: db.Role,
                as: "role",
                attributes: ["name"],
                required: false,
            },
        ])
        if (!admin) {
            throw catchError("Admin not found!", 404)
        }

        let _admin = new AdminService({}).getAdmin(admin)

        return res
            .status(200)
            .json(success("Admin retrieved successfully", _admin))
    } catch (error) {
        next(error)
    }
}

export const updateAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            firstName,
            lastName,
            email,
            roleId,
            isActive,
            gender,
            countryCode,
            phoneNumber,
            meta,
        } = req.body

        const admin = await new AdminService({ id: req.params.id }).findOne()
        if (!admin) {
            throw catchError("Admin not found!", 404)
        }

        const updatePayload = {
            ...(firstName && { firstName }),
            ...(lastName && { lastName }),
            ...(email && { email }),
            ...(roleId && { roleId }),
            ...(gender && { gender }),
            ...(phoneNumber && { phoneNumber }),
            ...(isActive !== undefined && { isActive }),
            ...(meta && { meta }), // Use meta from validation middleware (includes verified flag)
            ...(countryCode &&
                !meta && { meta: { ...admin.meta, countryCode } }),
        }

        const update = await new AdminService({ id: admin.id }).update(
            updatePayload
        )

        let token = null
        if (!req.admin?.id) {
            const data = {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                isAdmin: true,
            }
            token = await tokenize(data)
        }

        return res
            .status(200)
            .json(success("Admin updated successfully", update, { token }))
    } catch (error) {
        next(error)
    }
}

export const getAdmins = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { next: nextPage = "", prev = "", limit = 10 } = req.query
    try {
        let admins = await new AdminService({}).findAll(
            {
                // isActive: true,
                ...composeFilter(req),
            },
            Number(limit),
            nextPage as string,
            prev as string,
            undefined,
            [
                {
                    model: db.Role,
                    as: "role",
                    attributes: ["name"],
                    required: false,
                },
            ]
        )

        // @ts-ignore
        admins.edges = admins.edges.map(admin =>
            new AdminService({}).getAdmin(admin)
        )

        return res
            .status(200)
            .json(success("Admins retrieved successfully", admins))
    } catch (error) {
        next(error)
    }
}

export const deleteAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params
        const admin = await new AdminService({ id }).findOne()
        if (!admin) {
            throw catchError("Admin not found!", 404)
        }
        await new AdminService({ id }).delete()
        return res
            .status(200)
            .json(success("Admins deleted successfully", null))
    } catch (error) {
        next(error)
    }
}

export const deActivateAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id } = req.params
        const admin = await new AdminService({ id }).findOne()
        if (!admin) {
            throw catchError("Admin not found!", 404)
        }
        await await new AdminService({ id: admin.id }).update({
            ...{ isActive: !admin.isActive },
        })
        return res
            .status(200)
            .json(
                success(
                    `Admins ${
                        admin.isActive ? "deactivated" : "activated"
                    } successfully`,
                    null
                )
            )
    } catch (error) {
        next(error)
    }
}

export const adminLogin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { email, password } = req.body

        const adminEmail = await new AdminService({ email }).findOne([
            {
                model: db.Role,
                as: "role",
                attributes: ["name", "permission"],
                required: false,
            },
        ])
        const adminPhone = await new AdminService({
            phoneNumber: email,
        }).findOne()
        if (!adminEmail && !adminPhone) {
            throw catchError("Admin not found!", 404)
        }

        let admin = adminEmail || (adminPhone as IAdmin)

        if (!matchPassword(password, admin?.password)) {
            throw catchError("Email/Password incorrect!", 401)
        }

        const data = new AdminService({}).getAdmin(admin)

        //update last logged in
        await new AdminService({ id: admin.id }).update({
            meta: { ...admin.meta, lastLoggedIn: new Date() },
        })

        const token = await tokenize({
            isAdmin: true,
            id: admin.id,
            name: admin.name,
            email: admin.email,
        })

        recordAudit({
            activity: "Logged in",
            adminId: String(admin.id),
            meta: {
                isAdmin: true,
                id: admin.id,
                email: admin.email,
                name: admin.name,
            },
        })
        return res.status(200).json(
            success("Admin logged in successfully", data, {
                token,
                lastLoggedIn: adminEmail?.meta?.lastLoggedIn || new Date(),
            })
        )
    } catch (error) {
        next(error)
    }
}

export const adminForgotPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { email } = req.body
        const admin = await new AdminService({
            email,
            isActive: true,
        }).findOne()
        if (!admin) {
            throw catchError("Admin not found!", 404)
        }

        const { hash } = getCode()
        await new AdminService({ id: admin.id }).update({
            meta: { ...admin.meta, code: hash },
        })

        // send email

        return res.status(200).json(success("Otp sent successfully", null))
    } catch (error) {
        next(error)
    }
}

export const adminResetPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { otp, email, password } = req.body
        const admin = await new AdminService({
            email,
            isActive: true,
        }).findOne()

        if (!admin) {
            throw catchError("Account not found", 404)
        }

        if (!compareCode(otp, admin.meta?.code)) {
            throw catchError("Otp incorrect", 401)
        }

        if (
            differenceInMinutes(
                new Date(),
                new Date(admin.updatedAt as string)
            ) > CODE_EXPIRY.otp
        ) {
            throw catchError("Otp has expired", 403)
        }

        await new AdminService({ id: admin.id }).update({
            password: hashPassword(password),
            meta: { ...admin.meta, code: null },
        })

        return res
            .status(200)
            .json(success("Password reset successfully", null))
    } catch (error) {
        next(error)
    }
}

export const changePassword = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { newPassword, currentPassword } = req.body
        const admin = await new AdminService({
            id: req.admin.id,
            isActive: true,
        }).findOne()
        if (!admin) {
            throw catchError("Admin not found!", 404)
        }

        if (!matchPassword(currentPassword, admin.password)) {
            throw catchError("Password incorrect!")
        }

        await new AdminService({ id: req.admin.id }).update({
            password: hashPassword(newPassword),
        })

        return res
            .status(200)
            .json(success("Password changed successfully", null))
    } catch (error) {
        next(error)
    }
}
