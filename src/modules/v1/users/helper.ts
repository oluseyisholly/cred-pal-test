/** @format */

import { endOfDay, startOfDay } from "date-fns"
import { Request } from "express"
import { literal, Op, where } from "sequelize"
import { randomBytes } from "node:crypto"
import Postmark from "../../common/thirdParty/emails/postmark"
import verifyEmail from "../../common/thirdParty/emails/templates/verifyEmail"
import { IUser } from "../../../types"
import newUserAdmin from "../../common/thirdParty/emails/templates/newUserDetails"
import UserService from "./service"
import newBlogPost from "../../common/thirdParty/emails/templates/blogPost"
import db from "../../../database/postgres/models";
import AdminService from "../admins/service";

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
    // If logged-in user is an agent, automatically filter by their ID and agent code
    else if (req.admin?.id && req.admin?.agentCode) {
        filter.push({
            [Op.or]: [
                { agent: { [Op.eq]: req.admin.id } },
                { agentCodefk: { [Op.eq]: req.admin.agentCode } }
            ]
        })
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
    User: IUser,
    password: string,
    otp: string
) => {
    if (fromAdmin) {
        new Postmark().send(
            User.email,
            "Welcome Mail",
            "Your details to Ikoyi Lagoons",
            newUserAdmin("Verify Your Account", password, User)
        )
        return
    }
    new Postmark().send(
        User.email,
        "Welcome Mail",
        "Verify Your Account",
        verifyEmail(
            "Verify Your Account",
            otp.toString(),
            `${User.firstName} ${User.lastName}`
        )
    )
}

export const notifyUsersOfBlogPost = async (title: string) => {
    const Users = await new UserService({}).findAll({})
    // const users = Users.edges.reduce((acc, curr) => , {})
    const emails = Users.edges.map(User => User.email)
    await new Postmark().sendBulk(emails, "Blog", title, newBlogPost(title))
}

/**
 * Look up agent by agent code for referral signup
 * @param agentCode - The agent code to look up
 * @param currentAdminId - Current admin ID (if any)
 * @returns Object with agentId, agentName, and agentCode, or null values if not found
 */
export const lookupAgentByCode = async (agentCode: string, currentAdminId?: string) => {
    try {
        // If we already have an admin ID, use it
        if (currentAdminId) {
            const admin = await new AdminService({ id: currentAdminId }).findOne();
            if (admin) {
                return {
                    agentId: currentAdminId,
                    agentName: `${admin.firstName} ${admin.lastName}`,
                    agentCode: admin.agentCode
                };
            }
        }

        // Look up agent by agent code (case-insensitive)
        if (agentCode?.trim()) {
            const code = agentCode.trim();
            const agent = await db.Admin.findOne({
                where: {
                    agentCode: {
                        [Op.iLike]: code
                    }
                },
                attributes: ['id', 'firstName', 'lastName', 'agentCode']
            });
            
            if (agent) {
                return {
                    agentId: agent.id,
                    agentName: `${agent.firstName} ${agent.lastName}`,
                    agentCode: agent.agentCode
                };
            }
        }

        return {
            agentId: null,
            agentName: null,
            agentCode: null
        };
    } catch (error) {
        console.error('Error looking up agent by code:', error);
        return {
            agentId: null,
            agentName: null,
            agentCode: null
        };
    }
}
