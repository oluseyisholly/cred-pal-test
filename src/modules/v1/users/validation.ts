/** @format */

import { NextFunction, Request, Response } from "express"
import { z } from "zod"
import { catchError, generateOTP } from "../../common/utils"
import InvestorService from "./service"
import Postmark from "../../common/thirdParty/emails/postmark"
import verifyEmail from "../../common/thirdParty/emails/templates/verifyEmail"
import resetPasswordEmail from "../../common/thirdParty/emails/templates/resetPassword"
import { hashPassword } from "../../common/hashings"

export const createSchema = z.object({
    firstName: z
        .string({ required_error: "First Name is required" })
        .min(1, "First Name cannot be empty"),
    lastName: z
        .string({ required_error: "Last Name is required" })
        .min(1, "Last Name cannot be empty"),
    email: z.string({ required_error: "Enter a valid email" }).email(),
    phoneNumber: z
        .string({required_error: "Phone Number is required"})
        .min(10, "Phone number must be at least 10 digits")
        .max(15, "Phone number cannot exceed 15 digits")
        .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters"),
    countryCode: z.string().optional(),
    city: z.string({ required_error: "City is required" }),
    country: z.string({required_error: "Country is required"}),
    agentCode: z.string().optional(),
    profileImage: z.string().optional(),
    password: z
        .string({ required_error: "Password is required" })
        .min(1, "Password cannot be empty"),
    company: z.object({
        name: z.string().optional(),
        rcNumber: z.string(),
        email: z.string(),
        address: z.string()
    }).optional()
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
    city: z.string().optional(),
    country: z.string().optional(),
    company: z.object({
        name: z.string().optional(),
        rcNumber: z.string(),
        email: z.string(),
        address: z.string()
    }).optional()
})

export const loginSchema = z.object({
    email: z.string({ required_error: "Enter a valid email" }).email(),
    password: z
        .string({ required_error: "Password is required" })
        .min(1, "Password cannot be empty"),
})

export const verifySchema = z.object({
    email: z.string({ required_error: "Enter a valid email" }).email(),
    otp: z.string({ required_error: "OTP is required" }).min(4, "OTP cannot be empty"),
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
    const { phoneNumber, email } = req.body
    try {
        const [investorWithEmail, investorWithPhone] = await Promise.all([
            new InvestorService({ email }).findOne(),
            new InvestorService({ phoneNumber }).findOne(),
        ])

        if (investorWithEmail) throw catchError("Email already in use")
        if (investorWithPhone) throw catchError("Phone Number already in use")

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
        const [investor, investorWithEmail, investorWithPhone] =
            await Promise.all([
                new InvestorService({
                    id: String(id || req.user.id),
                }).findOne(),
                new InvestorService({ email }).findOne(),
                new InvestorService({ phoneNumber }).findOne(),
            ])

        if (!investor) throw catchError("Unknown Account", 404)
        if (investorWithEmail && investor.email !== investorWithEmail.email)
            throw catchError("Email already in use")
        if (
            investorWithPhone &&
            investor.phoneNumber !== investorWithPhone.phoneNumber
        )
            throw catchError("Phone Number already in use")

        req.params.id = String(id)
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
        const investor = await new InvestorService({ email }).findOne()

        if (!investor) throw catchError("Unknown Account", 404)
        const otp = generateOTP()

        console.log({ otp }, "BEFORE SENDING MAIL");
            // send email
        new Postmark().send(
            investor.email,
            "Welcome Mail",
            "Verify Your Account",
            verifyEmail(
                "Verify Your Account",
                otp.toString(),
                `${investor.firstName} ${investor.lastName}`
            )
        )
        
        console.log({ otp }, "AFTER SENDING MAIL");
        req.params.id = String(investor.id)
        req.body = { meta: { ...investor.meta, otp } }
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
        const investor = await new InvestorService({ email }).findOne()

        if (!investor) throw catchError("Unknown Account", 404)
        const otp = generateOTP()

            // send email
        new Postmark().send(
            investor.email,
            "Welcome Mail",
            "Forgot your Password?",
            resetPasswordEmail(
                "Forgot your Password?",
                otp.toString(),
            )
        )
        
        req.params.id = String(investor.id)
        req.body = { meta: { ...investor.meta, otp } }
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
        const investor = await new InvestorService({ email }).findOne()

        if (!investor) throw catchError("Unknown Account", 404)
        if (String(investor.meta.otp) !== otp) throw catchError("Invalid OTP", 400);
        
        req.params.id = String(investor.id)
        req.body = { meta: { ...investor.meta, otp: null }, password: hashPassword(password) }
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
        const investor = await new InvestorService({ id: String(req.user.id) }).findOne()

        if (!investor) throw catchError("Unknown Account", 404)
        
        req.params.id = String(investor.id)
        req.body = { meta: { ...investor.meta, hasDefaultPassword: false }, password: hashPassword(password) }
        return next()
    } catch (error) {
        next(error)
    }
}

export const validateVerifyRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { otp, email } = req.body
    try {
        const investor = await new InvestorService({ email }).findOne()

        if (!investor) throw catchError("Unknown Account", 404)
        if (String(investor.meta.otp) !== otp) throw catchError("Invalid OTP", 400);

        req.params.id = String(investor.id)
        req.body = { meta: { ...investor.meta, otp: null }, verified: true }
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
    const { id } = req.query;
    const { status } = req.body;
    try {
        const investor = await new InvestorService({
            id: String(id || req.user.id),
        }).findOne()

        if (!investor) throw catchError("Unknown Account", 404);
        if (investor.status === status) throw catchError(`Investor already ${investor.status}`, 400);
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
    const { id } = req.query;
    const { isActive } = req.body;
    try {
        const investor = await new InvestorService({
            id: String(id || req.user.id),
        }).findOne()

        if (!investor) throw catchError("Unknown Account", 404);
        if (investor.isActive === isActive) throw catchError(`Investor already ${investor.isActive ? "Activated" : "Deactivated"}`, 400);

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
        const investor = await new InvestorService({
            id: String(req.user.id),
        }).findOne()

        if (!investor) throw catchError("Unknown Account", 404);

        req.params.id = String(investor.id)
        req.body = { 
            meta: { 
                ...investor.meta, 
                notificationPreferences: req.body 
            } 
        }
        return next()
    } catch (error) {
        next(error)
    }
}
