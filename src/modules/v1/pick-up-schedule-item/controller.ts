/** @format */

import { Request, Response, NextFunction } from "express"
import { catchError, success } from "../../common/utils"
import { recordAudit } from "../audit-trails/controller"
import InvestorService from "../users/service"
import Alat from "../../common/thirdParty/alat"
import { issueWallet } from "../wallets/helper"
import KYCService from "../kyc/service"

export const createOrUpdate = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { id } = req.query
    try {
        let kyc = await new KYCService({
            investor: String(req.user?.id || id),
        }).findOne()

        if (!kyc) {
            kyc = await new KYCService({}).create({
                ...req.body,
                status: "pending",
                investor: String(req.user?.id || id),
            })
        } else {
            const { documents } = req.body
            kyc = await new KYCService({ id: kyc.id }).update({
                ...req.body,
                ...(documents && { documents: [kyc.documents, ...documents] }),
            })
        }

        if (req.admin?.id) {
            const obj = {
                adminId: String(req.admin.id),
                activity: id
                    ? `${req.admin.firstName} ${req.admin.lastName} updated investor kyc`
                    : `${req.user.firstName} ${req.user.lastName} added kyc record`,
                meta: kyc,
            }
            await recordAudit(obj)
        }
        return res.status(200).json(success("KYC created successfully", kyc))
    } catch (error) {
        next(error)
    }
}

export const get = async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.query
    try {
        const KYC = await new KYCService({
            investor: String(req.user?.id || id),
        }).findOne()

        return res.status(200).json(success("KYC fetch successfully", KYC))
    } catch (error) {
        next(error)
    }
}

export const verifyBVN = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const [kyc, investor] = await Promise.all([
            new KYCService({ investor: String(req.user.id) }).findOne(),
            new InvestorService({ id: String(req.user.id) }).findOne(),
        ])
        if (!kyc) throw catchError("You're yet to fill your kyc details", 400)
        if (!investor) throw catchError("Something went wrong", 400)

        const initialAlat = await new Alat()
            .createWallet(investor, kyc.bvn)
            .catch(e => {
                throw catchError("We can't verify your bvn. Try again later")
            })

        await new KYCService({ id: kyc.id }).update({
            meta: { ...kyc.meta, initialAlat },
        })

        return res.status(200).json(success("BVN Verified", {}))
    } catch (error) {
        next(error)
    }
}

export const confirmBVNOTP = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const { otp } = req.body
    try {
        const [kyc, investor] = await Promise.all([
            new KYCService({ investor: String(req.user.id) }).findOne(),
            new InvestorService({ id: String(req.user.id) }).findOne(),
        ])
        if (!kyc) throw catchError("KYC is yet to be filled", 400)
        if (!investor) throw catchError("Something went wrong");

        const alat = await new Alat()
            .validateWallet(kyc.meta.initialAlat.id, otp)
            .catch(() => {
                throw catchError(
                    "We're unable to verify your bvn at the moment",
                    400
                )
            })

        await issueWallet(kyc.investor, alat)
        await new KYCService({ id: kyc.id }).update({
            meta: { ...kyc.meta, alat },
        })
        await new InvestorService({ id: investor.id }).update({
            meta: {
                ...investor.meta,
                ...alat,
            },
        })

        return res.status(200).json(success("BVN verified successfully", {}))
    } catch (error) {
        next(error)
    }
}
