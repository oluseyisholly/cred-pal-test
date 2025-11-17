/** @format */

import { endOfDay, startOfDay } from "date-fns"
import { Request, Response, NextFunction } from "express"
import { Op, UUIDV4 } from "sequelize"

export const composeFilter = (req: Request) => {
    const { search, fromDate, toDate, adminId } = req.query

    let filterConditions = {}

    if (search) {
        filterConditions = {
            ...filterConditions,
            [Op.or]: [
                {
                    firstName: {
                        [Op.iLike]: `%${search}%`,
                    },
                },
                {
                    lastName: {
                        [Op.iLike]: `%${search}%`,
                    },
                },
                {
                    email: {
                        [Op.iLike]: `%${search}%`,
                    },
                },
                {
                    "$role.name$": {
                        [Op.iLike]: `%${search}%`,
                    },
                },
            ],
        }
    }

    if (fromDate && toDate) {
        filterConditions = {
            ...filterConditions,
            createdAt: {
                [Op.between]: [
                    startOfDay(new Date(fromDate as string)),
                    endOfDay(new Date(toDate as string)),
                ],
            },
        }
    }

    if (adminId) filterConditions = { ...filterConditions, adminId }

    return filterConditions
}

export const generateRerence = (): string => {
    return `LLH-${UUIDV4()}`
}

/**
 * Middleware to allow agents to view their own profile without permission check
 * @param hasPermission - The permission checking middleware function
 * @returns Middleware function
 */
export const allowOwnProfileAccess = (hasPermission: (config: any) => any) => {
    return (req: Request, res: Response, next: NextFunction) => {
        // If viewing own profile, skip permission check
        if (req.admin?.id === req.params.id) {
            return next();
        }
        // Otherwise, check permission
        return hasPermission({ module: "Admin", feature: "canView" })(req, res, next);
    };
};
