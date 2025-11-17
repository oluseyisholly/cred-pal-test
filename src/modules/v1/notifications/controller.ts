/** @format */

import { Request, Response, NextFunction } from "express"
import { success } from "../../common/utils"
import NotificationService from "./service"
import AdminService from "../admins/service"

export const fetch = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        let notifications = await new NotificationService({}).findAll({
            ...(req?.admin?.id && { admin: req.admin.id }),
            ...(req?.user?.id && { investor: req.user.id }),
            read: false,
        })

        if (req?.user?.id) {
            const seen = new Set<string>()
            const unique = notifications.edges.filter(n => {
                const key = `${n.investor}-${n.actionId}`
                if (seen.has(key)) return false
                seen.add(key)
                return true
            })
            notifications.edges = unique
        }

        return res
            .status(200)
            .json(success("Notification fetch successfully", notifications))
    } catch (error) {
        next(error)
    }
}

export const markRead = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { markAll, id } = req.body
    try {
        const admin = req.admin?.id;
        const result = await new NotificationService({
            ...(markAll && admin && { admin }),
            ...(id && { id }),
            ...(!admin && { investor: req.user.id })
        }).update({ read: true })

        return res
            .status(200)
            .json(success("Notification marked successfully", result))
    } catch (error) {
        next(error)
    }
}

type Props = {
    message: string
    investor: string
    action: string // offer sent, offer approved
    actionId: string // transactionId, offerId, etc
    actionTye: "offer" | "transaction"
}

export const createNotification = async (props: Props) => {
    const admins = await new AdminService({}).findAll({})
    if (!admins.edges.length) return null

    const data = admins.edges.map(admin => ({
        ...props,
        read: false,
        admin: String(admin.id),
    }))
    await new NotificationService({}).bulkCreate(data)
}
