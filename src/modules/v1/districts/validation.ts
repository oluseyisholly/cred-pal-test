/** @format */

import { NextFunction, Request, Response } from "express"
import { z } from "zod"
import { catchError } from "../../common/utils"
import DistrictService from "./service"

export const createSchema = z.object({
    districtNumber: z.string({ required_error: "Enter district number" }),
    name: z.string({ required_error: "Enter district name" }),    
})

export const updateSchema = z.object({
    districtNumber: z.string({ required_error: "Enter district number" }),
    name: z.string({ required_error: "Enter district name" }),
})

export const validateCreateRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { name, districtNumber } = req.body
    try {
        const [districtName, districtNum] = await Promise.all([
            new DistrictService({ name }).findOne(),
            new DistrictService({ districtNumber }).findOne(),
        ])

        if (districtName) throw catchError("District Name already exist", 400)
        if (districtNum) throw catchError("District Number already exist", 400)

        return next()
    } catch (error) {
        next(error)
    }
}

export const validateUpdateRequest = async (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    const { id } = req.params
    const { name, districtNumber } = req.body;
    try {
        const [district, districtName, districtNum] = await Promise.all([
            new DistrictService({
                id: String(id || req.user.id),
            }).findOne(),
            new DistrictService({ name }).findOne(),
            new DistrictService({ districtNumber }).findOne(),
        ])

        if (!district) throw catchError("Unknown District", 404)
        if (districtName && district.name !== districtName.name) throw catchError("Name already exists");
        if (districtNum && district.name !== districtNum.name) throw catchError("Name already exists");

        return next()
    } catch (error) {
        next(error)
    }
}
