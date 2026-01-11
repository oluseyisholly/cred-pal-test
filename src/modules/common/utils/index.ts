/** @format */

import { randomInt } from "crypto"
import { createHash215, encryptData } from "../hashings"
import { CreateErr } from "../../../types"
import { configs } from "./config"
import {
    startOfDay,
    endOfDay,
    startOfWeek,
    endOfWeek,
    startOfMonth,
    endOfMonth,
    startOfYear,
    endOfYear,
    subYears,
    subMonths,
    subDays,
    subWeeks
} from "date-fns";
import { Op } from "sequelize";


export const catchError: CreateErr = (
    message,
    code = 403,
    validations = undefined
) => {
    const err = new Error(message)
    // @ts-ignore
    err.code = code
    // @ts-ignore
    err.validations = validations
    return err
}

type PermissionType = {
    module: string
    permissions: Record<string, any>
}

export const tokenize = async (data: any) => {
    const token = encryptData(JSON.stringify(data))
    return token
}

export const success = (msg: string, data: any, meta?: object) => ({
    data,
    status: true,
    message: msg,
    ...(meta && { meta }),
})

export function generateRandomDigit(min: number, max: number) {
    return randomInt(min, max)
}

export function generateOTP(): string {
    return String(
        configs.NODE_ENV === "production"
            ? Math.floor(1000 + Math.random() * 9000)
            : 1234
    )
}

export const createReference = (name: string) => {
    return `${name.toUpperCase()}-${randomInt(
        111111111,
        999999999
    )}-${new Date().getTime()}`
}

export const getCode = () => {
    const code = generateRandomDigit(1111, 9999)
    const hash = createHash215(code.toString())
    return { code, hash }
}

export const compareCode = (code: string, hash: string) =>
    createHash215(code) === hash

export const acceptedFormats = ["image/png", "image/jpeg", "application/pdf"]

export const checkSimilarity = (name: string, nameResponse: string) => {
    const userFullNameSet = new Set([...name.toLowerCase()])
    const apiFullNameSet = new Set([...nameResponse.toLowerCase()])

    const intersection = new Set(
        [...userFullNameSet].filter(x => apiFullNameSet.has(x))
    )
    const union = new Set([...userFullNameSet, ...apiFullNameSet])

    const similarity = intersection.size / union.size
    return similarity * 100
}

export function generateAgentCode(firstName: string, lastName: string) {
    // Take the first character of each name and make uppercase
    const initials =
        (firstName[0] || "").toUpperCase() + (lastName[0] || "").toUpperCase()

    // Generate 9 random digits
    const randomDigits = Array.from({ length: 9 }, () =>
        Math.floor(Math.random() * 10)
    ).join("")

    return initials + randomDigits
}

const basePermission = {
    canCreate: false,
    canView: false,
    canUpdate: false,
    canDelete: false,
}

export const features = [
    {
        module: "Admin",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Wallet",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Role",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Investor",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Plots",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Agent",
        permissions: {
            ...basePermission,
        },
    },
    {
        module: "Audit",
        permissions: {
            canView: false,
        },
    },
    {
        module: "Request",
        permissions: {
            canTreat: false,
        },
    },
    {
        module: "Blog",
        permissions: {
            ...basePermission,
        },
    },
]

export function findAction(
    moduleKey: string,
    actionKey: string,
    permissions: PermissionType[]
): boolean {
    try {
        const permission = permissions.find(item => item.module == moduleKey)
        return permission?.permissions[actionKey]
    } catch (err) {
        return false
    }
}
export function getAbbreviation(input: string) {
    // Split input by spaces and filter out empty entries
    const words = input.trim().split(/\s+/).filter(Boolean)

    if (words.length === 1) {
        // If only one word, take the first 2 letters
        return words[0].substring(0, 2).toUpperCase()
    }

    // Otherwise, take the first letter of each of the first two words
    return (words[0][0] + words[1][0]).toUpperCase()
}

export function getLastAbbreviation(input: string) {
    const words = input.trim().split(/\s+/).filter(Boolean)

    if (words.length === 0) return ""

    const lastWord = words[words.length - 1]
    return lastWord[0].toUpperCase()
}

export const emptyPagination = {
    edges: [],
    pageInfo: {
        endCursor: "",
        startCursor: "",
        hasNextPage: false,
        hasPreviousPage: false,
    },
    totalCount: 0,
}

export const getDateRange = (range?: string) => {
  if (!range) return {}

  const now = new Date()

  switch (range) {
    // -------- DAY --------
    case 'current_day': {
      return {
        createdAt: {
          [Op.between]: [
            startOfDay(now),
            endOfDay(now),
          ],
        },
      }
    }

    case 'previous_day': {
      const prevDay = subDays(now, 1)
      return {
        createdAt: {
          [Op.between]: [
            startOfDay(prevDay),
            endOfDay(prevDay),
          ],
        },
      }
    }

    // -------- WEEK --------
    case 'current_week': {
      return {
        createdAt: {
          [Op.between]: [
            startOfWeek(now, { weekStartsOn: 1 }),
            endOfWeek(now, { weekStartsOn: 1 }),
          ],
        },
      }
    }

    case 'previous_week': {
      const prevWeek = subWeeks(now, 1)
      return {
        createdAt: {
          [Op.between]: [
            startOfWeek(prevWeek, { weekStartsOn: 1 }),
            endOfWeek(prevWeek, { weekStartsOn: 1 }),
          ],
        },
      }
    }

    // -------- MONTH --------
    case 'current_month': {
      return {
        createdAt: {
          [Op.between]: [
            startOfMonth(now),
            endOfMonth(now),
          ],
        },
      }
    }

    case 'previous_month': {
      const prevMonth = subMonths(now, 1)
      return {
        createdAt: {
          [Op.between]: [
            startOfMonth(prevMonth),
            endOfMonth(prevMonth),
          ],
        },
      }
    }

    // -------- YEAR --------
    case 'current_year': {
      return {
        createdAt: {
          [Op.between]: [
            startOfYear(now),
            endOfYear(now),
          ],
        },
      }
    }

    case 'previous_year': {
      const prevYear = subYears(now, 1)
      return {
        createdAt: {
          [Op.between]: [
            startOfYear(prevYear),
            endOfYear(prevYear),
          ],
        },
      }
    }

    default:
      return {}
  }
}


export function generateRequestId() {
  return (
    Date.now().toString(36) +
    '-' +
    Math.random().toString(36).slice(2, 11)
  );
}