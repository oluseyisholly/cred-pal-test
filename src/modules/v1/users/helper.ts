/** @format */

import { endOfDay, startOfDay } from "date-fns"
import { Request } from "express"
import { literal, Op, where } from "sequelize"
import { randomBytes } from "node:crypto"
import Postmark from "../../common/thirdParty/emails/postmark"
import { IUser } from "../../../types"
import newUserAdmin from "../../common/thirdParty/emails/templates/newUserDetails"

export const composeFilter = (req: Request) => {
    const {
        firstName,
        lastName,
        email,
        city,
        country,
        UserId,
        search,
        agent,
        status,
        offerStatus,
        verified,
        startDate,
        endDate,
    } = req.query
    let filter: any[] = []

    if (firstName) filter.push({ [Op.iLike]: `%${String(firstName)}%` })
    if (lastName) filter.push({ [Op.iLike]: `%${String(lastName)}%` })
    if (email) filter.push({ [Op.iLike]: `%${String(email)}%` })
    if (city) filter.push({ [Op.iLike]: `%${String(city)}%` })
    if (country) filter.push({ [Op.iLike]: `%${String(country)}%` })
    if (UserId) filter.push({ id: { [Op.eq]: UserId } })

    // If agent query param is provided, filter by that agent
    if (agent) {
        filter.push({ agent: { [Op.eq]: agent } })
    }

    if (status)
        filter.push({
            status: {
                [Op.eq]:
                    status.toString().toLowerCase() === "n/a" ? null : status,
            },
        })
    if (verified) filter.push({ verified: { [Op.eq]: Boolean(verified) } })
    if (offerStatus)
        filter.push(
            where(literal(`LOWER(("meta"->>'offerStatus'))`), {
                [Op.like]: `%${String(offerStatus).toLowerCase()}%`,
            })
        )
    if (endDate && startDate)
        filter.push({
            createdAt: {
                [Op.between]: [
                    startOfDay(new Date(startDate as string)),
                    endOfDay(new Date(endDate as string)),
                ],
            },
        })

    if (search) {
        filter.push({ firstName: { [Op.iLike]: `%${String(search)}%` } })
        filter.push({ lastName: { [Op.iLike]: `%${String(search)}%` } })
        filter.push({ email: { [Op.iLike]: `%${String(search)}%` } })
        filter.push({ phoneNumber: { [Op.iLike]: `%${String(search)}%` } })
        filter.push(
            where(literal(`LOWER(("meta"->>'accountNumber'))`), {
                [Op.like]: `%${String(search).toLowerCase()}%`,
            })
        )
        // @ts-ignore
        filter = { [Op.or]: filter }
    } else {
        // @ts-ignore
        filter = { [Op.and]: filter }
    }

    return filter
}

export const generateDefaultPassword = () => {
    return `${randomBytes(8).toString("hex")}`
}

export function generateCustomerId() {
    // Take the first character of each name and make uppercase

    // Generate 9 random digits
    const randomDigits = Array.from({ length: 9 }, () =>
        Math.floor(Math.random() * 10)
    ).join("")

    return randomDigits
}

export const sendNewUserMail = (
    fromAdmin: boolean,
    user: IUser,
    otp: string
) => {
    new Postmark().send(
        user.email,
        "Welcome Mail",
        "Welcome to Zold Tyme",
        newUserAdmin("Verify Your Account", user)
    )
}
