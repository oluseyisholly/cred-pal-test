/** @format */

import { Request, Response, NextFunction } from "express"
import { differenceInMinutes } from "date-fns"
import {
    catchError,
    compareCode,
    generateAgentCode,
    generateOTP,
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
import newAdminCredentials from "../../common/thirdParty/emails/templates/newAdminCredentials"


export const addAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const transaction = await db.sequelize.transaction()

    try {
        const {
            firstName,
            lastName,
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

        // Get role information to check if it's an Agent role
        const role = await db.Role.findOne({
            where: { id: roleId },
            attributes: ["name"],
        })

        if (!role) {
            throw catchError("Role not found", 404)
        }

        const roleName =
            (role as any)?.get?.("name") ??
            (role as any)?.dataValues?.name ??
            (role as any)?.name
        const isPrivilegedRole =
            String(roleName || "")
                .toLowerCase()
                .includes("agent") ||
            String(roleName || "")
                .toLowerCase()
                .includes("super admin")

        //generate Agent Code
        const agentCode = generateAgentCode(firstName, lastName)

        let finalPassword = password
        let otp: number | undefined = undefined
        const isAgentSelfSignup =
            !req.admin &&
            String(roleName || "")
                .toLowerCase()
                .includes("agent")

        // Prepare email side-effects to run AFTER successful commit
        let sendAdminCreatedEmail = false
        let sendSelfSignupOtpEmail = false
        let adminCreatedPasswordForEmail = ""
        let adminCreatedAgentCodeForEmail: string | undefined

        if (isPrivilegedRole && !isAgentSelfSignup) {
            // Generate a random 8-character password for admin-created agents
            const chars =
                "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
            finalPassword = Array.from({ length: 8 }, () =>
                chars.charAt(Math.floor(Math.random() * chars.length))
            ).join("")
            adminCreatedPasswordForEmail = finalPassword
            adminCreatedAgentCodeForEmail = String(roleName || "")
                .toLowerCase()
                .includes("agent")
                ? agentCode
                : undefined
            sendAdminCreatedEmail = true
        } else if (isAgentSelfSignup) {
            // For agent self-signup, generate OTP and send verification email (no agent code here)
            otp = generateOTP()
            sendSelfSignupOtpEmail = true
        }

        const admin = await new AdminService({})
            .create(
                {
                    firstName,
                    lastName,
                    email,
                    password: hashPassword(finalPassword),
                    isActive: true,
                    roleId,
                    phoneNumber,
                    type:
                        isAgentSelfSignup ||
                        String(roleName || "")
                            .toLowerCase()
                            .includes("agent")
                            ? "agent"
                            : "admin",
                    meta: {
                        ...req.admin,
                        ...(!isAgentSelfSignup &&
                            isPrivilegedRole && { isDefaultPassword: true }), // Only for admin-created agents
                        countryCode,
                        ...(otp && { otp }), // Store OTP for verification
                        verified: !isAgentSelfSignup, // Agent self-signup needs verification
                    },
                    gender,
                    agentCode,
                },
                transaction
            )
            .catch(e => {
                throw catchError("Error processing request")
            })

        if (req.admin?.id) {
            recordAudit({
                activity: `${req.admin.firstName} ${req.admin.lastName} added ${firstName} ${lastName} as Admin`,
                adminId: String(req.admin.id),
                meta: {
                    operator: req.admin,
                    addedAdmin: admin,
                },
            })
        }

        // Commit the transaction if everything succeeds
        await transaction.commit()

        // Run side-effect emails AFTER commit
        try {
            if (sendAdminCreatedEmail) {
                const Postmark = (
                    await import("../../common/thirdParty/emails/postmark")
                ).default
                const adminDataForEmail = {
                    firstName,
                    lastName,
                    email,
                    id: String(admin.id),
                } as any
                new Postmark().send(
                    email,
                    "Welcome to Ikoyi Lagoons",
                    "Account Created - Login Credentials",
                    newAdminCredentials(
                        "Account Created - Login Credentials",
                        adminCreatedPasswordForEmail,
                        adminDataForEmail,
                        adminCreatedAgentCodeForEmail
                    )
                )
            }
            if (sendSelfSignupOtpEmail && otp) {
                const Postmark = (
                    await import("../../common/thirdParty/emails/postmark")
                ).default
                const baseTemplate = (
                    await import(
                        "../../common/thirdParty/emails/templates/baseTemplate"
                    )
                ).default
                const emailContent = `
                    <p>Hello ${firstName} ${lastName},</p>
                    <p>Welcome to Ikoyi Lagoons! Please use the following OTP to verify your email:</p>
                    <div align="center" style="background-color:#ffffff;padding:20px;border-radius:10px;">
                        <h2 style="margin:0;">${otp}</h2>
                    </div>
                    <p>This OTP will expire in 10 minutes.</p>
                `
                new Postmark().send(
                    email,
                    "Welcome to Ikoyi Lagoons",
                    "Verify your Email",
                    baseTemplate("Verify your Email", emailContent)
                )
            }
        } catch (e) {
            // swallow email errors so creation remains successful
            console.warn("Post-commit email send failed:", e)
        }

        return res
            .status(200)
            .json(success("Admin created successfully", admin))
    } catch (error) {
        // Rollback the transaction if there's an error
        try {
            await transaction.rollback()
        } catch {}
        // Handle unique constraint errors gracefully
        const err: any = error
        if (
            err?.name === "SequelizeUniqueConstraintError" ||
            err?.original?.code === "23505"
        ) {
            return next(catchError("Admin with email/phone number exist", 400))
        }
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

        // Generate token if this is a self-update (not admin updating another admin)
        let token = null
        if (!req.admin?.id) {
            const data = {
                id: admin.id,
                firstName: admin.firstName,
                lastName: admin.lastName,
                email: admin.email,
                isAdmin: true, // Agent tokens need this flag to access admin-protected routes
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

export const getAdminAsAgents = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const {
        // search = "",
        next: nextPage = "",
        prev = "",
        limit = 10,
    } = req.query
    try {
        let admins = await new AdminService({}).getAgentSummary(
            limit as number,
            prev as string,
            nextPage as string
        )

        // @ts-ignore
        admins.edges = admins.edges.map(admin => {
            return {
                id: admin.id,
                firstName: admin.firstName,
                lastName: admin.lastName,
                email: admin.email,
                phoneNumber: admin.phoneNumber,
                agentCode: admin.agentCode,
                role: admin.roleId,
                roleData: admin.role,
                roleId: admin.roleId,
                createdAt: admin.createdAt,
                isActive: admin.isActive,
                noOfInvestors: admin.noOfInvestors || 0,
                totalTransactions: admin.totalTransactions || 0,
                totalCommission: admin.totalCommission || 0,
            }
        })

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

        let admin: any = adminEmail

        if (adminPhone) admin = adminPhone

        if (!matchPassword(password, admin?.password)) {
            throw catchError("Email/Password incorrect!", 401)
        }

        // Block agent login if email not verified
        const roleName = (admin?.role?.name || "").toLowerCase?.() || ""
        const isAgentRole = roleName.includes("agent")
        if (isAgentRole && admin?.meta?.verified !== true) {
            throw catchError("Please verify your email to continue.", 403)
        }

        const data = new AdminService({}).getAdmin(admin)

        //update last logged in
        await new AdminService({ id: admin.id }).update({
            meta: { ...admin.meta, lastLoggedIn: new Date() },
        })

        const token = await tokenize({
            isAdmin: true,
            id: admin.id,
            firstName: admin.firstName,
            lastName: admin.lastName,
            email: admin.email,
        })

        recordAudit({
            activity: "Logged in",
            adminId: String(admin.id),
            meta: {
                isAdmin: true,
                id: admin.id,
                email: admin.email,
                firstName: admin.firstName,
                lastName: admin.lastName,
                emailNotification: admin.emailNotification,
            },
        })

        const isDefaultPassword = Boolean(
            (admin as any)?.meta?.isDefaultPassword
        )

        return res
            .status(200)
            .json(
                success("Admin logged in successfully", data, {
                    token,
                    isDefaultPassword,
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

        // await agenda.schedule(
        //     "in 2 seconds",
        //     queueDefinition.SEND_NOTIFICATION,
        //     {
        //         email,
        //         emailBody: String(code),
        //         notificationType: "email",
        //         emailType: "reset-password",
        //         emailSubject: "Reset Password",
        //     }
        // )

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
            meta: {
                ...admin.meta,
                isDefaultPassword: false,
            },
        })

        return res
            .status(200)
            .json(success("Password changed successfully", null))
    } catch (error) {
        next(error)
    }
}
