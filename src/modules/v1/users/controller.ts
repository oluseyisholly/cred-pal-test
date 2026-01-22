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
import UserService from "./service"
import { recordAudit } from "../audit-trails/controller"
import JsonToCsvUtility from "../../common/utils/json.csv"
import { getRangeQueries } from "../pick-up-schedule/helper"
import RevolutService from "../../common/thirdParty/revolut"
import CounterPartyService from "../counterparty/service"
import { configs } from "../../common/utils/config"
import { CreateCounterParty } from "../../common/thirdParty/revolut/type"
import { ICounterparty, IUser } from "../../../types"
import db from "../../../database/postgres/models"
import PushNotification from "../../common/firebase/sender"

const { REVOLUT_COUNTRY, REVOLUT_CURRENCY } = configs

export const create = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const otp = generateOTP()

        console.log({ body: req.body }, "REQUEST BODY");

        const userClass = new UserService({})
        const user = await userClass.create({
            type: 'personal',
            ...req.body,
            isActive: true,
            meta: {
                otp,
            },
        })

        return res
            .status(200)
            .json(success("User created successfully", userClass.getUser(user)))
    } catch (error: any) {
        next(error)
    }
}

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { countryCode, phoneNumber, token } = req.body
    try {
        const otp = generateOTP()
        const user = await new UserService({
            countryCode,
            phoneNumber,
            isActive: true,
        }).findOne()

        if (!user) throw catchError("incorrect detail", 400)

        await new UserService({ id: user.id }).update({
            meta: { ...user.meta, otp, ...(token && { token }) },
        })

        const d = await new PushNotification({ token: user.meta.token }).sendToDevice("Login Successful", `Your OTP is ${otp}`)
        console.log({ d }, "PUSH NOTIFICATION RESPONSE");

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
        if (user.meta.otp !== otp)
            throw catchError("Invalid OTP. Please check your sms", 400)

        await new UserService({ id: user.id }).update({
            meta: { ...user.meta, otp: null },
            ...(user.verified && { verified: true }),
        })

        const payload = {
            isAdmin: false,
            id: user.id,
            email: user.email,
            phoneNumber: user.phoneNumber,
        }
        const token = await tokenize(payload)

        new PushNotification({ token: user.meta.token }).sendToDevice("Login Verified", `You logged in on ${new Date().toLocaleString()}`)


        return res
            .status(200)
            .json(success("User verified successfully", {}, { token }))
    } catch (error) {
        next(error)
    }
}

export const update = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { country, iban, bic } = req.body

    const t = await db.sequelize.transaction()

    const userId = req?.user?.id as string
    try {
        const user = await new UserService({
            id: userId || req.params.id,
        }).findOne()

        if (!user) throw catchError("User Not found")

        if (iban && bic) {
            // 🔒 Check if counterparty already exists with same iban + bic
            const existingCounterParty = await new CounterPartyService({
                userId,
                iban,
                bic,
            }).findOne()

            if (!existingCounterParty) {
                const payload = {
                    individual_name: {
                        first_name: user.firstName,
                        last_name: user.lastName,
                    },
                    bank_country: REVOLUT_COUNTRY,
                    currency: REVOLUT_CURRENCY,
                    sort_code: iban,
                    account_no: bic,
                }

                const data = await RevolutService.createCounterParty(payload)

                const counterPartyPayload: ICounterparty = {
                    profileType: data.profile_type,
                    userId,
                    name: data.name,
                    counterPartyId: data.id,
                    accountId: data.accounts[0].id,
                    bankCountry: data.accounts[0].bank_country,
                    accountNo: data.accounts[0].account_no,
                    iban,
                    bic,
                    currency: data.accounts[0].currency,
                    accountType: data.accounts[0].type,
                }

                const service = new CounterPartyService({})
                await service.create(counterPartyPayload, t)
            }
        }

        const _User = await new UserService({
            id: userId || req.params.id,
        }).update(
            {
                ...req.body,
                ...(country && { meta: { ...user.meta, country } }),
            },
            t
        )

        let token = null

        if (!req.admin?.id) {
            const data = {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
            }
            token = await tokenize(data)
        }

        await t.commit()

        return res.status(200).json(
            success("User account updated successfully", _User, {
                token,
            })
        )
    } catch (error) {
        await t.rollback()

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
        const userId = req.user?.id || req.params.id

        if (!req.user && !req.params.id)
            throw catchError("You're not authorized")

        const user = (await new UserService({
            id: String(req.user?.id || req.params.id),
        }).findOne()) as any

        if (!user) throw catchError("Account not found", 404)

        const service = new CounterPartyService({ userId })
        const counterParty = await service.findOne()

        let _user = user?.dataValues as IUser & Partial<ICounterparty>

        if (counterParty) {
            _user = {
                ..._user,
                iban: counterParty.iban,
                bic: counterParty.bic,
                accountNo: counterParty.accountNo,
            }
        } else {
            _user = { ..._user, iban: null, bic: null, accountNo: null }
        }

        return res
            .status(200)
            .json(success("User account fetched successfully", _user))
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
            [["createdAt", "DESC"]]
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

export const countUsers = async (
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
            new UserService({}).count({
                ...currentDateFilter,
            }),
            new UserService({}).count({
                ...previousDateFilter,
            }),
        ])

        let total = await new UserService({}).count({
            ...dateFilter,
            ...currentDateFilter,
        })

        const percentageChange =
            ((currentTotal - previousTotal) / previousTotal) * 100

        return res.status(200).json(
            success("Users counted successfully", {
                total,
                percentageChange,
            })
        )
    } catch (error) {
        next(error)
    }
}

export const CounterParty = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        req.body

        const data = await RevolutService.createCounterParty(
            req.body as CreateCounterParty
        )

        return res.status(200).json(
            success("Counter created successfully", {
                data,
            })
        )
    } catch (error) {
        next(error)
    }
}
