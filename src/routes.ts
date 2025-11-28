/** @format */

import { Router, Request, Response, NextFunction } from "express"

import v1 from "./modules/v1"

const router = Router()

// Controllers
router.use("/v1", v1)

// Home
router.get("/", (_req: Request, res: Response) =>
    res.send("Welcome to ZOLDTYME Backend Service")
)

// Catch-all (404)
router.use((_req: Request, res: Response, _next: NextFunction) =>
    res.status(404).send(`Unable to find the resources you're looking for.`)
)

export default router
