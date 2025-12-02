/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { createSchema } from "./validation"
import { getAllPickUpDates, createPickUpDate, getAllPickUpTimeByPickUpDateId } from "./controller"

const pickUpDateRouter = Router({
    caseSensitive: true,
    strict: true,
})

pickUpDateRouter.post("/", validator.body(createSchema), createPickUpDate)

pickUpDateRouter.get("/", getAllPickUpDates)

pickUpDateRouter.get("/:pickupDate/pick-up-time", getAllPickUpTimeByPickUpDateId)


export default pickUpDateRouter
