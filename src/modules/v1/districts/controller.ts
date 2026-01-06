/** @format */

import { NextFunction, Request, Response } from "express"
import { catchError, success } from "../../common/utils"
import {
    composeFilter
} from "./helper"
import DistrictService from "./service"
import { recordAudit } from "../audit-trails/controller"


export const create = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const districtClass = new DistrictService({});
        const result = await districtClass.create({
            ...req.body,            
        })

        return res.status(200).json(success("User created successfully", result))
    } catch (error: any) {
        next(error)
    }
}

export const update = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {   
    try {
        const district = await new DistrictService({
            id: req.params.id,
        }).findOne()

        if (!district) throw catchError("District Not found")

        const _district = await new DistrictService({
            id: req.user?.id || req.params.id,
        }).update({ ...req.body })

        if (req.admin?.id) {
            const obj = {
                adminId: String(req.admin.id),
                activity: `${req.admin.name} updated a district`,
                meta: _district,
            }
            await recordAudit(obj)
        }

        return res.status(200).json(
            success("User account updated successfully", _district)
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
        const _district = await new DistrictService({
            id: req.params.id,
        }).findOne()

        if (!_district) throw catchError("District Not found")

        await new DistrictService({
            id: req.params.id,
        }).delete()

        const obj = {
            adminId: String(req.admin.id),
            activity: `${req.admin.name} deleted a district;`,
            meta: _district,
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
        const districts = await new DistrictService({}).findAll(
            filter,
            limit as number,
            nextPage as string,
            prev as string,
            [["createdAt", "DESC"]],
        )

        return res.status(200).json(success("Districts fetch successfully", districts))
    } catch (error) {
        next(error)
    }
}

export const get = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const districtclass = new DistrictService({ id: String(req.params.id) })
        const district = await districtclass.findOne()
        if (!district) throw catchError("Profile does not exist");


        return res.status(200).json(success("District fetch successfully", district))
    } catch (error) {
        next(error)
    }
}
