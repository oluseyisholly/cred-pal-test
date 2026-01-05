/** @format */

import { NextFunction, Request, Response } from "express"
import { z } from "zod"
import { catchError, generateOTP } from "../../common/utils"
import DriverService from "./service"
import Postmark from "../../common/thirdParty/emails/postmark"
import resetPasswordEmail from "../../common/thirdParty/emails/templates/resetPassword"
import { hashPassword, matchPassword } from "../../common/hashings"

export const createSchema = z.object({
    firstName: z.string({ required_error: "Enter first name" }),
    lastName: z.string({ required_error: "Enter last name" }),
    email: z.string({ required_error: "Enteremail" }),
    phoneNumber: z
        .string({ required_error: "Phone Number is required" })
        .min(10, "Phone number must be at least 10 digits")
        .max(15, "Phone number cannot exceed 15 digits")
        .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters"),
    countryCode: z.string().optional(),
})

export const updateSchema = z.object({
    firstName: z
        .string({ required_error: "firstName is required" })
        .min(1, "firstName cannot be empty"),
    lastName: z
        .string({ required_error: "lastName is required" })
        .min(1, "lastName cannot be empty"),
    email: z.string({ required_error: "Enter a valid email" }).email(),
    phoneNumber: z.string().optional(),
    countryCode: z.string().optional(),
    country: z.string().optional(),
    defaultAddress: z
        .object({
            address: z.string({ required_error: "Enter address" }),
            latitude: z.string({ required_error: "Enter latitude" }),
            longitude: z.string({ required_error: "Enter longitude" }),
        })
        .optional(),
})

export const addressSchema = z.object({
    defaultAddress: z
        .object({
            address: z.string({ required_error: "Enter address" }),
            latitude: z.string({ required_error: "Enter latitude" }),
            longitude: z.string({ required_error: "Enter longitude" }),
        })
        .optional(),
})

export const loginSchema = z.object({
    token: z.string().optional(),
    email: z.string({ required_error: "Enter a valid email" }).email(),
    password: z
        .string({ required_error: "Phone Number is required" })
        .min(1, "Password cannot be empty"),
})

export const resendSchema = z.object({
    email: z.string({ required_error: "Enter a valid email" }).email(),
})

export const resetPasswordSchema = z.object({
    email: z.string({ required_error: "Enter a valid email" }).email(),
    password: z.string({ required_error: "Enter a valid password" }),
    otp: z.string({ required_error: "Enter a otp email" }),
})

export const changePasswordSchema = z.object({
    currentPassword: z.string({ required_error: "Enter a valid password" }),
    password: z.string({ required_error: "Enter a valid password" }),
})

export const validateCreateRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { phoneNumber, countryCode, email } = req.body
    try {
        const [driver, driverEmail] = await Promise.all([
            new DriverService({ phoneNumber, countryCode }).findOne(),
            new DriverService({ email }).findOne(),
        ])

        if (driver) throw catchError("Phone Number in use")
        if (driverEmail) throw catchError("Email already in use")

        return next()
    } catch (error) {
        next(error)
    }
}

export const validateUpdateRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { phoneNumber, email } = req.body
    const { id } = req.query
    try {
        const [user, userWithEmail, userWithPhone] = await Promise.all([
            new DriverService({
                id: String(id || req.user.id),
            }).findOne(),
            new DriverService({ email }).findOne(),
            new DriverService({ phoneNumber }).findOne(),
        ])

        if (!user) throw catchError("Unknown Account", 404)
        if (userWithEmail && user.email !== userWithEmail.email)
            throw catchError("Email already in use")
        if (userWithPhone && user.phoneNumber !== userWithPhone.phoneNumber)
            throw catchError("Phone Number already in use")

        req.params.id = String(id)
        const country = req.body.country
        delete req.body.country
        req.body = {
            ...req.body,
            meta: {
                ...user.meta,
                country,
            },
        }
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateAddressRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { id } = req.user
    try {
        const user = new DriverService({
            id: String(id),
        }).findOne()

        if (!user) throw catchError("Unknown Account", 404)

        req.params.id = String(id)
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateForgotPasswordRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { email } = req.body
    try {
        const driver = await new DriverService({ email }).findOne()

        if (!driver) throw catchError("Unknown Account", 404)
        const otp = generateOTP()

        // send email
        new Postmark().send(
            driver.email,
            "Welcome Mail",
            "Forgot your Password?",
            resetPasswordEmail("Forgot your Password?", otp.toString())
        )

        req.params.id = String(driver.id)
        req.body = { meta: { ...driver.meta, otp } }
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateResetPasswordRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { email, otp, password } = req.body
    try {
        const user = await new DriverService({ email }).findOne()

        if (!user) throw catchError("Unknown Account", 404)
        if (String(user.meta.otp) !== otp) throw catchError("Invalid OTP", 400)

        req.params.id = String(user.id)
        req.body = {
            meta: { ...user.meta, otp: null },
            password: hashPassword(password),
        }
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateChangePasswordRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { password, currentPassword } = req.body
    try {
        const driver = await new DriverService({
            id: String(req.user.id),
        }).findOne()

        if (!driver) throw catchError("Unknown Account", 404)
        if (!matchPassword(currentPassword, driver.password)) {
            throw catchError("Current Password is incorrect", 400)
        }

        req.params.id = String(driver.id)
        req.body = { password: hashPassword(password) }
        return next()
    } catch (error) {
        next(error)
    }
}
