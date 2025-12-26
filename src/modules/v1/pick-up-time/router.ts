/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { createSchema } from "./validation"
import {
    getAllPickUpTimes,
    createPickUpTime,
    deletePickUpTime,
} from "./controller"

const pickUpTimeRouter = Router({
    caseSensitive: true,
    strict: true,
})

pickUpTimeRouter.post("/", validator.body(createSchema), createPickUpTime)

// pickUpTimeRouter.patch(
//     "/",
//     validator.body(createSchema),
//     upTimePickUpTime
// )

pickUpTimeRouter.delete("/:id", deletePickUpTime)
pickUpTimeRouter.get("/", getAllPickUpTimes)

export default pickUpTimeRouter
