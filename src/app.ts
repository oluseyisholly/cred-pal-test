import express from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
// import compression from "compression"
import routes from "./routes"
import { sendResponse } from "./utils/response"
import { errorMiddleware } from "./middleware/errorMiddleware"

const app = express()

app.use(helmet())
app.use(cors({ origin: true, credentials: true }))
// app.use(compression())
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan("dev"))

app.use(routes)

app.use((req, res) =>
  sendResponse(res, 404, `Route ${req.originalUrl} not found`, null)
)

app.use(errorMiddleware)

export default app
