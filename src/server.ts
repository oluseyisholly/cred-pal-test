/** @format */

import cors from "cors"
import helmet from "helmet"
import express, { RequestHandler } from "express"
import { createServer } from "http"
import compression from "compression"
import fileUpload from "express-fileupload"

import "./modules/common/queues"
import routes from "./routes"
import { errorHandler } from "./modules/common/utils/middleware"

const app = express()
const httpServer = createServer(app)

// const apiLimiter = rateLimit({
//     windowMs: 10 * 60 * 1000, // 10 minutes
//     max: 100, // limit each IP to 100 requests per windowMs
//     message: "Too many request from this IP, please try again after 10 minutes",
// })

// Middlewares
app.use(helmet())
app.use(compression() as unknown as RequestHandler)




app.use(
    cors({
        origin: (_origin, callback) => {
            callback(null, true)
        },
        credentials: true,
    })
)

app.use(express.urlencoded({ extended: true, limit: "10mb" }))
app.use(express.json({ limit: "10mb" }))
app.disable("x-powered-by")

app.use(
    fileUpload({
        limits: { fileSize: 50 * 1024 * 1024 },
        useTempFiles: true,
        tempFileDir: "/upload/",
    }) as unknown as RequestHandler
)




app.use("/", routes)

// Error handlers
app.use(errorHandler)

export default httpServer
