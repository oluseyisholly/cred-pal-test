/** @format */

import { NextFunction, Request, Response } from "express"
import { hashPassword, matchPassword } from "../../common/hashings"
import { catchError, success, tokenize, generateOTP } from "../../common/utils"
import {
    composeFilter,
    generateCustomerId,
    generateDefaultPassword,
    lookupAgentByCode,
    sendNewUserMail,
} from "./helper"
import UserService from "./service"
import { recordAudit } from "../audit-trails/controller"
import JsonToCsvUtility from "../../common/utils/json.csv"
import Postmark from "../../common/thirdParty/emails/postmark"
import verifyEmail from "../../common/thirdParty/emails/templates/verifyEmail"
import { Op } from "sequelize"
import db from "../../../database/postgres/models"

export const create = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { password, company, profileImage, countryCode, agentCode } = req.body
    try {
        const otp = generateOTP()
        const defaultPassword = generateDefaultPassword()
        const customerId = generateCustomerId();

        // Look up agent by agent code if provided (for referral signup)
        const {
            agentId,
            agentName,
            agentCode: foundAgentCode,
        } = await lookupAgentByCode(agentCode, req.admin?.id)

        const User = await new UserService({}).create({
            ...req.body,
            isActive: true,
            ...(agentId && { agent: agentId }),
            ...(foundAgentCode && { agentCodefk: foundAgentCode }),
            customerId,
            password: req.admin?.id
                ? hashPassword(defaultPassword)
                : hashPassword(password), // GENERATE RANDOM PASSWORD IF FROM ADMIN
            meta: {
                ...company,
                profileImage,
                countryCode,
                otp,
                hasDefaultPassword: !!req.admin?.id,
                ...(agentName && { agentName }),
            },
        })

        // send email
        sendNewUserMail(
            !!req.admin?.id,
            User,
            defaultPassword,
            User.meta.otp.toString()
        )

        if (req.admin) {
            const obj = {
                adminId: String(req.admin.id),
                activity: req.admin
                    ? `${req.admin.firstName} ${req.admin.lastName} added an User; ${User.lastName} ${User.firstName}`
                    : `${User.firstName} ${User.lastName} registered an account`,
                meta: User,
            }
            await recordAudit(obj)
        }
        return res
            .status(200)
            .json(success("User created successfully", User))
    } catch (error: any) {
        console.log(error, "User CREATE ERROR");
        // Handle unique constraint errors gracefully
        if (error?.name === 'SequelizeUniqueConstraintError' || error?.original?.code === '23505') {
            const field = error?.errors?.[0]?.path || 'field';
            const constraintName = error?.original?.constraint || '';
        
            if (field === 'email' || constraintName.includes('email')) {
                return next(catchError('This email address is already registered. Please use a different email or try logging in.', 400))
            } else if (field === 'phoneNumber' || constraintName.includes('phone')) {
                return next(catchError('This phone number is already registered. Please use a different phone number.', 400))
            } else {
                return next(catchError('Something went wrong. Please try again.', 400))
            }
        }
        
        // Handle agent code not found
        if (error?.message?.includes('agent') && error?.message?.includes('not found')) {
            return next(catchError('The agent code you entered is invalid. Please check the code and try again.', 400))
        }
        
        next(error)
    }
}

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { email, password } = req.body
    try {
        const otp = generateOTP()
        const User = await new UserService({
            email,
            isActive: true,
        }).findOne()

        if (!User) throw catchError("Email/Password incorrect", 400)
        if (!matchPassword(password, User?.password)) {
            throw catchError("Email/Password incorrect!", 400)
        }

        if (!User.verified) {
            const inv = await new UserService({ id: User.id }).update({
                meta: { ...User.meta, otp },
            })
            new Postmark().send(
                User.email,
                "Welcome Mail",
                "Verify Your Account",
                verifyEmail(
                    "Verify Your Account",
                    inv.meta.otp.toString(),
                    `${User.firstName} ${User.lastName}`
                )
            )
        }

        const data = {
            id: User.id,
            firstName: User.firstName,
            lastName: User.lastName,
            email: User.email,
            verified: User.verified,
            hasDefaultPassword: User.meta.hasDefaultPassword,
        }

        const token = await tokenize(data)

        return res
            .status(200)
            .json(success("User login successfully", data, { token }))
    } catch (error) {
        next(error)
    }
}

export const update = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const User = await new UserService({
            id: req.user?.id || req.params.id,
        }).findOne()

        if (!User) throw catchError("User Not found")

        const _User = await new UserService({
            id: req.user?.id || req.params.id,
        }).update({ ...req.body })

        if (req.admin?.id) {
            const obj = {
                adminId: String(req.admin.id),
                activity: `${req.admin.firstName} ${req.admin.lastName} updated an User, ${User.lastName} ${User.firstName}`,
                meta: User,
            }
            await recordAudit(obj)
        }

        let token = null

        if (!req.admin?.id) {
            const data = {
                id: User.id,
                firstName: User.firstName,
                lastName: User.lastName,
                email: User.email,
            }
            token = await tokenize(data)
        }

        return res.status(200).json(
            success("User account updated successfully", _User, {
                token,
            })
        )
    } catch (error) {
        next(error)
    }
}

export const remove = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const User = await new UserService({
            id: req.params.id,
        }).findOne()

        if (!User) throw catchError("User Not found")

        await new UserService({
            id: req.params.id,
        }).delete()

        const obj = {
            adminId: String(req.admin.id),
            activity: `${req.admin.firstName} ${req.admin.lastName} deleted an User; ${User.lastName} ${User.firstName}`,
            meta: User,
        }
        await recordAudit(obj)

        return res
            .status(200)
            .json(success("User account deleted successfully", null))
    } catch (error) {
        next(error)
    }
}

export const get = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const User = await new UserService({
            id: req.user?.id || req.params.id,
        }).findOne()

        if (!User) throw catchError("Account not found", 404)

        return res
            .status(200)
            .json(success("User account fetched successfully", User))
    } catch (error) {
        next(error)
    }
}

export const fetch = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { limit = 10, next: nextPage, prev } = req.query
    try {
        const filter = composeFilter(req)
        const User = await new UserService({}).findAll(
            filter,
            limit as number,
            nextPage as string,
            prev as string,
            [["createdAt", "DESC"]],
            [
                {
                    model: db.Admin,
                    as: "agentAs",
                    attributes: ["id", "firstName", "lastName", "agentCode"],
                    required: false,
                },
            ]
        )

        return res
            .status(200)
            .json(success("User fetch successfully", User))
    } catch (error) {
        next(error)
    }
}

export const dashboard = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        // Build base filter for agent if applicable
        let baseFilter: any = {}
        if (req.admin?.id && req.admin?.agentCode) {
            baseFilter = {
                [Op.or]: [
                    { agent: { [Op.eq]: req.admin.id } },
                    { agentCodefk: { [Op.eq]: req.admin.agentCode } },
                ],
            }
        }

        const [total, defaults, active, inactive] = await Promise.all([
            new UserService(baseFilter).countDocuments(),
            new UserService({
                ...baseFilter,
                status: "default",
            }).countDocuments(),
            new UserService({
                ...baseFilter,
                isActive: true,
            }).countDocuments(),
            new UserService({
                ...baseFilter,
                isActive: false,
            }).countDocuments(),
        ])

        return res.status(200).json(
            success("User dashboard fetch successfully", {
                total,
                active,
                default: defaults,
                inactive,
            })
        )
    } catch (error) {
        next(error)
    }
}

export const download = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { search } = req.query
    try {
        const Users = await new UserService({}).downloadRecords(
            search as string
        )

        return JsonToCsvUtility.sendCsvBinaryResponse(
            Users,
            "Users.csv",
            res
        )
    } catch (error) {
        next(error)
    }
}

export const uploadProfilePhoto = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        //@ts-ignore
        if (!req?.files || !req?.files?.files) {
            return res.status(400).json({
                status: false,
                message: "No photo uploaded",
            })
        }

        const file = Array.isArray(req.files?.files)
            ? req.files?.files[0]
            : req.files?.files

        // Upload to Cloudinary
        const CloudinaryService = (
            await import("../../common/thirdParty/cloudinary")
        ).CloudinaryService
        const photoUrl = await CloudinaryService.uploadImage(
            file.tempFilePath,
            "User-profiles"
        )

        // Update User profile with photo URL
        const UserId =
            req.user?.id || req.body.UserId || req.query.UserId

        if (!UserId) {
            throw catchError("User ID is required", 400)
        }

        const User = await new UserService({
            id: UserId,
        }).findOne()

        if (!User) {
            throw catchError("User not found", 404)
        }

        const updatedUser = await new UserService({
            id: UserId,
        }).update({ profilePhoto: photoUrl })

        return res.status(200).json(
            success("Profile photo uploaded successfully", {
                ...updatedUser,
                profilePhoto: photoUrl,
            })
        )
    } catch (error) {
        next(error)
    }
}
