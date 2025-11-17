import { Router } from "express";
import { create } from "./controller";

const settlmentRouter = Router();

settlmentRouter.post("/", create);

export default settlmentRouter;