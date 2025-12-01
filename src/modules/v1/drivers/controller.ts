/** @format */

import { NextFunction, Request, Response } from "express"
import { catchError, success, tokenize, generateOTP } from "../../common/utils"
import {
    composeFilter
} from "./helper"
import UserService from "./service"
import { recordAudit } from "../audit-trails/controller"
import { hashPassword, matchPassword } from "../../common/hashings"


export const create = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { firstName } = req.body;
    try {
        const otp = generateOTP();

        const userClass = new UserService({});
        const totalCount = await userClass.countDocuments();
        const user = await userClass.create({
            ...req.body,
            isActive: true,
            driverId: `ZT${Number(totalCount).toFixed(5).replace('.', '-')}`,
            password: hashPassword(`${firstName}-${Math.floor(1000 + Math.random() * 9000)}`),
            meta: {
                otp,
            },
        })

        return res.status(200).json(success("User created successfully", userClass.getDriver(user)))
    } catch (error: any) {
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
        const user = await new UserService({
            email,
            isActive: true,
        }).findOne()

        if (!user) throw catchError("Email/Password is incorrect", 400)
        if (!matchPassword(password, user.password)){
            throw catchError("Email/Password is incorrect", 400)
        }

        const token = await tokenize({
            isAdmin: false,
            isDriver: true,
            id: user.id,
            
        })     

        return res.status(200).json(success("Driver login successfully", {}, { token }))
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
