/** @format */

import { NextFunction, Request, Response } from "express"
import {
    catchError,
    success,
    tokenize,
    generateOTP,
    getDateRange,
} from "../../common/utils"
import { composeFilter } from "./helper"
import DriverService from "./service"
import { recordAudit } from "../audit-trails/controller"
import { hashPassword, matchPassword } from "../../common/hashings"
import { getRangeQueries } from "../pick-up-schedule/helper"
import Postmark from "../../common/thirdParty/emails/postmark"
import driverPasswordEmail from "../../common/thirdParty/emails/templates/driverPassword"

export const create = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { firstName } = req.body
    try {
        const otp = generateOTP()
        const password = `${firstName}-${Math.floor(
            1000 + Math.random() * 9000
        )}`

        const userClass = new DriverService({})
        const totalCount = await userClass.countDocuments()
        const user = await userClass.create({
            ...req.body,
            isActive: true,
            driverId: `ZT${Number(totalCount).toFixed(5).replace(".", "-")}`,
            password: hashPassword(password),
            meta: {
                otp,
            },
        })

        new Postmark().send(
            user.email,
            "Welcome Mail",
            "Verify Your Account",
            driverPasswordEmail("Your login password", user.firstName, password)
        )

        return res
            .status(200)
            .json(
                success("User created successfully", userClass.getDriver(user))
            )
    } catch (error: any) {
        next(error)
    }
}

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { email, password, token: pushToken } = req.body
    try {
        const user = await new DriverService({
            email,
            isActive: true,
        }).findOne()

        if (!user) throw catchError("Email/Password is incorrect", 400)
        if (!matchPassword(password, user.password)) {
            throw catchError("Email/Password is incorrect", 400)
        }

        if (pushToken && user.meta.token !== pushToken) {
            await new DriverService({ id: user.id }).update({
                meta: { ...user.meta, token: pushToken },
            })
        }

        const token = await tokenize({
            isAdmin: false,
            isDriver: true,
            id: user.id,
        })

        return res
            .status(200)
            .json(success("Driver login successfully", {}, { token }))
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
        const driver = await new DriverService({
            id: req.user?.id || req.params.id,
        }).findOne()

        if (!driver) throw catchError("User Not found")

        const _User = await new DriverService({
            id: req.user?.id || req.params.id,
        }).update({ ...req.body })

        if (req.admin?.id) {
            const obj = {
                adminId: String(req.admin.id),
                activity: `${req.admin.name} updated an User, ${driver.lastName} ${driver.firstName}`,
                meta: driver,
            }
            await recordAudit(obj)
        }

        let token = null

        if (!req.admin?.id) {
            const data = {
                id: driver.id,
                firstName: driver.firstName,
                lastName: driver.lastName,
                email: driver.email,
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
        const User = await new DriverService({
            id: req.params.id,
        }).findOne()

        if (!User) throw catchError("User Not found")

        await new DriverService({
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

export const fetch = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { limit = 10, next: nextPage, prev } = req.query
    try {
        const filter = composeFilter(req)
        const User = await new DriverService({}).findAll(
            filter,
            limit as number,
            nextPage as string,
            prev as string,
            [["createdAt", "DESC"]]
        )

        return res.status(200).json(success("User fetch successfully", User))
    } catch (error) {
        next(error)
    }
}

export const get = async (req: Request, res: Response, next: NextFunction) => {
    const id = req.user?.id || req.query?.id
    try {
        const driverclass = new DriverService({ id: String(id) })
        const driver = await driverclass.findOne()
        if (!driver) throw catchError("Profile does not exist")

        return res
            .status(200)
            .json(
                success(
                    "Driver fetch successfully",
                    driverclass.getDriver(driver)
                )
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
        const UserId = req.user?.id || req.body.UserId || req.query.UserId

        if (!UserId) {
            throw catchError("User ID is required", 400)
        }

        const User = await new DriverService({
            id: UserId,
        }).findOne()

        if (!User) {
            throw catchError("User not found", 404)
        }

        const updatedUser = await new DriverService({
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

export const countDrivers = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { range } = req.query // current_day | current_week | current_month

        const rangeQueries = getRangeQueries(range as string)

        const dateFilter = getDateRange(range as string)
        const currentDateFilter = getDateRange(rangeQueries.current as string)
        const previousDateFilter = getDateRange(rangeQueries.previous as string)

        const [currentTotal, previousTotal] = await Promise.all([
            new DriverService({}).count({
                ...currentDateFilter,
            }),
            new DriverService({}).count({
                ...previousDateFilter,
            }),
        ])

        let total = await new DriverService({}).count({
            ...dateFilter,
            ...currentDateFilter,
        })

        const percentageChange =
            ((currentTotal - previousTotal) / previousTotal) * 100

        return res.status(200).json(
            success("Driver counted successfully", {
                total,
                percentageChange,
            })
        )
    } catch (error) {
        next(error)
    }
}
