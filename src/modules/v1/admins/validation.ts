/** @format */

import { NextFunction, Request, Response } from "express"
import { z } from "zod"
import { catchError } from "../../common/utils"


export const addAdminSchema = z.object({
    name: z
        .string({ required_error: "firstName is required" })
        .min(1, "firstName cannot be empty"),
    email: z
        .string({ required_error: "Enter a valid email" })
        .email(),
    phoneNumber: z
        .string({ required_error: "Enter a valid phone number" })
        .optional(),
    roleId: z
        .string({ required_error: "Role is required" })
        .min(1, "Role cannot be empty"),
    password: z
        .string({ required_error: "Password is required" })
        .min(1, "Password cannot be empty"),
    gender: z
        .string({ required_error: "Gender is required" })
        .min(1, "Gender cannot be empty"),
    countryCode: z
        .string()
        .optional(),
})

export const updateAdminSchema = z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    email: z.string().optional(),
    role: z.string().optional(),
    phoneNumber: z.string().optional(),
    isActive: z.boolean().optional(),
    gender: z.string().optional(),
    countryCode: z.string().optional(),
})

export const idSchema = z.object({
    id: z
        .string({ required_error: "Id is required" })
        .min(1, "Id cannot be empty"),
})

export const emailSchema = z.object({
    email: z
        .string({ required_error: "Email is required" })
        .min(1, "Email cannot be empty"),
})

export const resetSchema = z.object({
    email: z
        .string({ required_error: "Email is required" })
        .min(1, "Email cannot be empty"),
    password: z
        .string({ required_error: "Password is required" })
        .min(1, "Password cannot be empty"),
    otp: z
        .string({ required_error: "Otp is required" })
        .min(1, "Otp cannot be empty"),
})

export const paginationSchema = z
    .object({
        search: z.string().optional(),
        next: z.string().optional(),
        prev: z.string().optional(),
        limit: z.string().optional(),
    })
    .strict()

export const loginSchema = z
    .object({
        email: z
            .string({ required_error: "Email is required" })
            .email()
            .min(1, "Email cannot be empty"),
        password: z
            .string({ required_error: "Password is required" })
            .min(1, "Password cannot be empty"),
    })
    .strict()

export const changePasswordSchema = z
    .object({
        currentPassword: z
            .string({ required_error: "Current password is required" })
            .min(1, "Current password cannot be empty"),
        newPassword: z
            .string({ required_error: "New Password is required" })
            .min(1, "New Password cannot be empty"),
    })
    .strict()

export const verifyAdminSchema = z.object({
    email: z.string({ required_error: "Enter a valid email" }).email(),
    otp: z.string({ required_error: "OTP is required" }).min(4, "OTP cannot be empty"),
})

export const resendAdminSchema = z.object({
    email: z.string({ required_error: "Enter a valid email" }).email(),
})

export const validateCreateRequest = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { phoneNumber, email, countryCode } = req.body;
    try {
        console.log("=== VALIDATE CREATE REQUEST ===", { phoneNumber, email, hasAdmin: !!req.admin });
        
        if (!phoneNumber && !email)
            throw catchError("Phone number and email cannot be empty", 400)
        if (!email) req.body.email = `${phoneNumber}@sample.com`

        if (countryCode) {
            const code = String(countryCode).trim()
            const normalizedCode = code.startsWith('+') ? code : `+${code}`
            const local = String(phoneNumber || '').replace(/\s+/g, '')
            req.body.phoneNumber = `${normalizedCode}${local}`
        }

        if (req.body.phoneNumber && !String(req.body.phoneNumber).startsWith("+")) {
            throw catchError('Phone number must start with +')
        }

        try {
            const db = (await import("../../../database/postgres/models")).default as any
            const roleId = req.body.roleId
            if (roleId) {
                const role = await db.Role.findOne({ where: { id: roleId }, attributes: ['name'] })
                const roleName = (role as any)?.get?.('name') ?? (role as any)?.dataValues?.name ?? (role as any)?.name
                const label = String(roleName || '').toLowerCase()
                const isPasswordOptional = label.includes('agent') || label.includes('super admin')
                if (isPasswordOptional && (!req.body.password || String(req.body.password).length === 0)) {
                    req.body.password = 'temp-password'
                }
            }
        } catch {}

        return next();
    } catch (error) {
        next(error)
    }
}
