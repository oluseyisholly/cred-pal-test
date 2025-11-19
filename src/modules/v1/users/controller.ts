/** @format */

import { NextFunction, Request, Response } from "express"
import { catchError, success, tokenize, generateOTP } from "../../common/utils"
import {
    composeFilter
} from "./helper"
import UserService from "./service"
import { recordAudit } from "../audit-trails/controller"
import JsonToCsvUtility from "../../common/utils/json.csv"
import Postmark from "../../common/thirdParty/emails/postmark"
import verifyEmail from "../../common/thirdParty/emails/templates/verifyEmail"


export const create = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { profileImage, countryCode } = req.body
    try {
        const otp = generateOTP()

        const user = await new UserService({}).create({
            ...req.body,
            isActive: true,
            meta: {
                profileImage,
                countryCode,
                otp,
            },
        })

        if (req.admin) {
            const obj = {
                adminId: String(req.admin.id),
                activity: req.admin
                    ? `${req.admin.name} added an User; ${user.lastName} ${user.firstName}`
                    : `${user.firstName} ${user.lastName} registered an account`,
                meta: user,
            }
            await recordAudit(obj)
        }
        return res.status(200).json(success("User created successfully", user))
    } catch (error: any) {
        next(error)
    }
}

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { countryCode, phoneNumber } = req.body
    try {
        const otp = generateOTP()
        const user = await new UserService({
            countryCode,
            phoneNumber,
            isActive: true,
        }).findOne()

        if (!user) throw catchError("incorrect detail", 400)

        await new UserService({ id: user.id }).update({
            meta: { ...user.meta, otp },
        });

        new Postmark().send(
            user.email,
            "Verify Login",
            "Verify Login",
            verifyEmail(
                "Verify Login",
                user.meta.otp.toString(),
                `${user.firstName} ${user.lastName}`
            )
        )

        return res.status(200).json(success("User login successfully", {}))
    } catch (error) {
        next(error)
    }
}

export const verifyLogin = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { countryCode, phoneNumber, otp } = req.body
    try {
        const user = await new UserService({
            countryCode,
            phoneNumber,
            isActive: true,
        }).findOne()

        if (!user) throw catchError("incorrect detail", 400)
            // check for otp time
        if (user.meta.otp !== otp) throw catchError("Invalid OTP. Please check your email", 400);

        await new UserService({ id: user.id }).update({
            meta: { ...user.meta, otp: null },
        });
        
        const token = {
            id: user.id
        }

        return res.status(200).json(success("User login successfully", {}, { token }))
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
                activity: `${req.admin.name} updated an User, ${User.lastName} ${User.firstName}`,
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
            activity: `${req.admin.name} deleted an User; ${User.lastName} ${User.firstName}`,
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
        )

        return res.status(200).json(success("User fetch successfully", User))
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

        return JsonToCsvUtility.sendCsvBinaryResponse(Users, "Users.csv", res)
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
        const UserId = req.user?.id || req.body.UserId || req.query.UserId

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
