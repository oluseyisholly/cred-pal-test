/** @format */

import { Router } from "express"
import { getAllPickUpAddresss } from "./controller"

const pickUpAddressRouter = Router({
    caseSensitive: true,
    strict: true,
})

pickUpAddressRouter.get("/", getAllPickUpAddresss)

export default pickUpAddressRouter
