/** @format */

import { NextFunction, Request, Response } from "express"
import { z } from "zod"
import { catchError, generateOTP } from "../../common/utils"
import UserService from "./service"
import Postmark from "../../common/thirdParty/emails/postmark"
import verifyEmail from "../../common/thirdParty/emails/templates/verifyEmail"
import resetPasswordEmail from "../../common/thirdParty/emails/templates/resetPassword"
import { hashPassword } from "../../common/hashings"
import DistrictService from "../districts/service"

export const createSchema = z.object({
    phoneNumber: z
        .string({ required_error: "Phone Number is required" })
        .min(10, "Phone number must be at least 10 digits")
        .max(15, "Phone number cannot exceed 15 digits")
        .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters"),
    countryCode: z.string().optional(),
    districtId: z.string().optional(),
    type: z.enum(["personal", "business"]).optional(),
})

export const updateSchema = z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    email: z.string({ required_error: "Email is required" }),
    phoneNumber: z.string({ required_error: "Phone number is required" }),
    country: z.string().optional(),
    districtId: z.string().optional(),
    type: z.enum(["personal", "business"]).optional(),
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
    countryCode: z.string({ required_error: "Enter a valid country code" }),
    phoneNumber: z
        .string({ required_error: "Phone Number is required" })
        .min(1, "Phone Number cannot be empty"),
})

export const verifyLoginSchema = z.object({
    otp: z.string({ required_error: "Enter a OTP" }),
    countryCode: z.string({ required_error: "Enter a valid country code" }),
    phoneNumber: z
        .string({ required_error: "Phone Number is required" })
        .min(1, "Phone Number cannot be empty"),
})

export const onboardingSchema = z.object({
    email: z.string({ required_error: "Enter a valid email" }).email(),
    firstName: z.string({ required_error: "First name is required" }),
    lastName: z.string({ required_error: "Last name is required" }),
    type: z.enum(["personal", "business"]).optional(),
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

export const statusSchema = z.object({
    status: z.enum(["pending", "approved", "deactivated"]),
})

export const accountSchema = z.object({
    isActive: z.boolean({ required_error: "Add is active to schema" }),
})

export const notificationPreferencesSchema = z.object({
    pauseAll: z.boolean().optional(),
    push: z.boolean().optional(),
    sms: z.boolean().optional(),
    email: z.boolean().optional(),
    construction: z.boolean().optional(),
    transactions: z.boolean().optional(),
    security: z.boolean().optional(),
    articles: z.boolean().optional(),
})

export const validateCreateRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { phoneNumber, countryCode, districtId } = req.body
    try {
        const user = await new UserService({
            phoneNumber,
            countryCode,
        }).findOne()

        if (user) throw catchError("Phone Number already in use", 400);

        console.log({ districtId }, "DISTRICT ID");
        if (districtId) {
            const dist = await new DistrictService({ id: districtId }).findOne()
            console.log({ dist }, "DISTRICT");
            if (!dist)
                throw catchError(
                    "District not found. Select another district",
                    404
                )    
            req.body.district = {
                name: dist.name,
                id: dist.id,
                number: dist.districtNumber,
            }
        }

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
    const { phoneNumber, email, districtId } = req.body
    const { id } = req.query

    try {
        const userId = req.user.id
        const targetUserId = String(id || userId)

        const [user, userWithEmail, userWithPhone] = await Promise.all([
            new UserService({ id: targetUserId }).findOne(),
            email ? new UserService({ email }).findOne() : null,
            phoneNumber ? new UserService({ phoneNumber }).findOne() : null,
        ])

        if (!user) throw catchError("Unknown Account", 404)

        // ✅ allow same email if it's the same user
        if (email && userWithEmail && userWithEmail.id !== user.id) {
            throw catchError("Email already in use")
        }

        // ✅ allow same phone if it's the same user
        if (phoneNumber && userWithPhone && userWithPhone.id !== user.id) {
            throw catchError("Phone Number already in use")
        }

        if (districtId) {
            const dist = await new DistrictService({ id: districtId }).findOne()
            if (!dist)
                throw catchError(
                    "District not found. Select another district",
                    404
                )

            req.body.district = {
                name: dist.name,
                id: dist.id,
                number: dist.districtNumber,
            }
        }

        req.params.id = targetUserId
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
        const user = await new UserService({
            id: String(id),
        }).findOne()

        if (!user) throw catchError("Unknown Account", 404)

        req.params.id = String(id || req.user.id)
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateResendRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { email } = req.body
    try {
        const user = await new UserService({ email }).findOne()

        if (!user) throw catchError("Unknown Account", 404)
        const otp = generateOTP()

        console.log({ otp }, "BEFORE SENDING MAIL")
        // send email
        new Postmark().send(
            user.email,
            "Welcome Mail",
            "Verify Your Account",
            verifyEmail(
                "Verify Your Account",
                otp.toString(),
                `${user.firstName} ${user.lastName}`
            )
        )

        console.log({ otp }, "AFTER SENDING MAIL")
        req.params.id = String(user.id)
        req.body = { meta: { ...user.meta, otp } }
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
        const user = await new UserService({ email }).findOne()

        if (!user) throw catchError("Unknown Account", 404)
        const otp = generateOTP()

        // send email
        new Postmark().send(
            user.email,
            "Welcome Mail",
            "Forgot your Password?",
            resetPasswordEmail("Forgot your Password?", otp.toString())
        )

        req.params.id = String(user.id)
        req.body = { meta: { ...user.meta, otp } }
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
        const user = await new UserService({ email }).findOne()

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
    const { password } = req.body
    try {
        const user = await new UserService({
            id: String(req.user.id),
        }).findOne()

        if (!user) throw catchError("Unknown Account", 404)

        req.params.id = String(user.id)
        req.body = {
            meta: { ...user.meta, hasDefaultPassword: false },
            password: hashPassword(password),
        }
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateOnboardRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const user = req.user
        console.log(user)

        if (!user) throw catchError("Unknown Account", 404)

        req.params.id = String(user.id)
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateStatusRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { id } = req.query
    // const { status } = req.body;
    try {
        const user = await new UserService({
            id: String(id || req.user.id),
        }).findOne()

        if (!user) throw catchError("Unknown Account", 404)
        req.body = { isActive: false }

        req.params.id = String(id)
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateStateRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { id } = req.query
    const { isActive } = req.body
    try {
        const user = await new UserService({
            id: String(id || req.user.id),
        }).findOne()

        if (!user) throw catchError("Unknown Account", 404)
        if (user.isActive === isActive)
            throw catchError(
                `Investor already ${
                    user.isActive ? "Activated" : "Deactivated"
                }`,
                400
            )

        req.params.id = String(id)
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateNotificationPreferencesRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const user = await new UserService({
            id: String(req.user.id),
        }).findOne()

        if (!user) throw catchError("Unknown Account", 404)

        req.params.id = String(user.id)
        req.body = {
            meta: {
                ...user.meta,
                notificationPreferences: req.body,
            },
        }
        return next()
    } catch (error) {
        next(error)
    }
}
