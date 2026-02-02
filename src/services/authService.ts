/** @format */

import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { env } from "../config/env"
import { User } from "../models/User"
import { ApiError } from "../utils/errors"
import { AuthResponse } from "../types/auth"
import { LoginInput, RegisterInput } from "../validators/authSchemas"

const buildAuthResponse = (
    token: string,
    user: typeof User.prototype
): AuthResponse => ({
    token,
    user: {
        id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
    },
})

export const registerUser = async (
    payload: RegisterInput
): Promise<AuthResponse> => {
    const existing = await User.findOne({ email: payload.email })
    if (existing) {
        throw new ApiError(409, "Email already in use")
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10)
    const user = await User.create({
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        password: hashedPassword,
    })

    const token = jwt.sign({ userId: user._id.toString() }, env.jwtSecret)

    return buildAuthResponse(token, user)
}

export const loginUser = async (payload: LoginInput): Promise<AuthResponse> => {
    const user = await User.findOne({ email: payload.email })
    if (!user) {
        throw new ApiError(401, "Invalid credentials")
    }

    const isMatch = await bcrypt.compare(payload.password, user.password)
    if (!isMatch) {
        throw new ApiError(401, "Invalid credentials")
    }

    const token = jwt.sign({ userId: user._id.toString() }, env.jwtSecret)

    return buildAuthResponse(token, user)
}
