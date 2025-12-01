/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { createSchema } from "./validation"
import {
    getAllPickUpDates,
    createPickUpDate,
    updatePickUpDate,
    deletePickUpDate,
} from "./controller"

const pickUpDateRouter = Router({
    caseSensitive: true,
    strict: true,
})

pickUpDateRouter.post(
    "/",
    validator.body(createSchema),
    createPickUpDate
)

pickUpDateRouter.patch(
    "/",
    validator.body(createSchema),
    updatePickUpDate
)

pickUpDateRouter.delete("/", deletePickUpDate)
pickUpDateRouter.get("/", getAllPickUpDates)

export default pickUpDateRouter
